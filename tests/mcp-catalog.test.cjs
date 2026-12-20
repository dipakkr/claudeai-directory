/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, fetchApi) {
  const context = { exports: {}, URL, require(name) {
    if (name === 'server-only') return {};
    if (name === '@/lib/api-server') return { fetchApi };
    if (name === '@/data/mcp-logos.json') return require('../src/data/mcp-logos.json');
    throw new Error(name);
  } };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText, context);
  return context.exports;
}

const { mcpToItem, buildOrders } = load('src/lib/directory.ts');
const page = Array.from({length: 200}, (_, i) => ({slug: 'server-' + i, name: 'Server ' + i}));

test('one shared destination per slug, including unranked approvals past the first page', async () => {
  const calls = [];
  const { mcpCatalog } = load('src/lib/server/mcp-catalog.ts', async path => {
    calls.push(path);
    return { data: calls.length === 1 ? page : [
      { ...page[0], name: 'Duplicate' },
      { slug: 'new-server', name: 'New', author: { name: 'repo-owner' }, submitter_name: 'someone-else' },
    ] };
  });
  const items = (await mcpCatalog()).map(mcpToItem);
  assert.deepEqual(calls, ['/mcp-servers?limit=200', '/mcp-servers?limit=200&skip=200']);
  assert.equal(items.length, 201);
  assert.equal(items[0].name, 'Server 0');
  assert.equal(items.at(-1).author, 'repo-owner');
  assert.equal(items.at(-1).href, '/mcp/new-server');
  const orders = buildOrders(items, {trending: [items[1].key]}, false);
  assert.equal(orders.trending[0], items[1].key);
  assert.ok(orders.trending.includes('mcp:new-server'));
});

test('stops if the API repeats a full page and keeps valid results on a later outage', async () => {
  for (const next of [null, { data: page }]) {
    let count = 0;
    const { mcpCatalog } = load('src/lib/server/mcp-catalog.ts', async () => {
      assert.ok(++count <= 2);
      return count === 1 ? { data: page } : next;
    });
    assert.equal((await mcpCatalog()).length, 200);
    assert.equal(count, 2);
  }
});

test('credit supports legacy names and never assigns authorship to the submitting account', () => {
  assert.equal(mcpToItem({ id: 'legacy', author: 'Legacy' }).author, 'Legacy');
  assert.equal(mcpToItem({ id: 'empty', submitter_name: 'someone' }).author, undefined);
});
