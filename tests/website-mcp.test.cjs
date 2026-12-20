/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const src = path.join(__dirname, '../src');
const modules = new Map();
function load(name, dir = src) {
  const target = name.startsWith('@/') ? path.join(src, name.slice(2)) : path.join(dir, name);
  const file = fs.existsSync(target + '.ts') ? target + '.ts' : path.join(target, 'index.ts');
  if (modules.has(file)) return modules.get(file);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, URL, Response, TextDecoder, Buffer, require: id => load(id, path.dirname(file)),
  }, { filename: file });
  modules.set(file, exports);
  return exports;
}

const { GET, POST, DELETE } = load('app/web-design-systems/mcp/route');
const { designs, appDesigns } = load('data/website-designs');
const { defaultMode, designFile, websiteHtml } = load('data/website-designs/render');
const endpoint = 'http://localhost:3000/web-design-systems/mcp';
const current = '2026-07-28';
const headers = { 'content-type': 'application/json; charset=utf-8', accept: 'application/json, text/event-stream' };
const post = (body, extra) => POST(new Request(endpoint, {
  method: 'POST', headers: { ...headers, ...extra }, body: typeof body === 'string' ? body : JSON.stringify(body),
}));
const rpc = (method, params, extra) => post({ jsonrpc: '2.0', id: 0, method, params }, extra);
const call = (name, args) => rpc('tools/call', { name, arguments: args });
const get = args => call('get_website_design', args);
async function result(response) {
  assert.equal(response.status, 200);
  assert.equal(response.headers.has('mcp-session-id'), false);
  assert.equal(response.headers.has('set-cookie'), false);
  const body = await response.json();
  assert.equal(body.jsonrpc, '2.0');
  assert.equal(body.id, 0);
  return body.result;
}
async function failure(response, status, code) {
  assert.equal(response.status, status);
  const { error } = await response.json();
  assert.equal(error.code, code);
  return error;
}

test('legacy clients can initialize, notify, ping and list read-only design and template tools', async () => {
  for (const protocolVersion of ['2025-03-26', '2025-06-18', '2025-11-25', 'unknown']) {
    const init = await result(await rpc('initialize', {
      protocolVersion, clientInfo: { name: 'test', version: '1' }, capabilities: {},
    }));
    assert.equal(init.protocolVersion, protocolVersion === 'unknown' ? '2025-11-25' : protocolVersion);
    assert.deepEqual(init.capabilities, { tools: {} });
  }
  const ack = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(ack.status, 202);
  assert.equal(await ack.text(), '');
  assert.deepEqual(await result(await rpc('ping')), {});
  const { tools } = await result(await rpc('tools/list', {}, { 'MCP-Protocol-Version': '2025-11-25' }));
  assert.deepEqual(tools.map(t => t.name), ['list_website_designs', 'get_website_design', 'list_web_templates', 'get_web_template']);
  assert.ok(tools.every(t => t.annotations.readOnlyHint && !t.annotations.openWorldHint));
  assert.deepEqual(tools[1].inputSchema.required, ['slug']);
});

test('catalog includes only websites and both files match downloads in every theme', async () => {
  const list = await result(await call('list_website_designs'));
  const rows = JSON.parse(list.content[0].text);
  assert.deepEqual(rows.map(d => d.slug), Array.from(designs, d => d.slug));
  for (const [i, design] of designs.entries()) {
    const { slug } = design;
    assert.equal(rows[i].defaultTheme, defaultMode(slug));
    for (const theme of [undefined, 'dark', 'light']) {
      const mode = theme ?? defaultMode(slug);
      assert.deepEqual((await result(await get({ slug, theme }))).content, [
        { type: 'text', text: 'DESIGN.md\n' + designFile(design, mode) },
        { type: 'text', text: 'index.html\n' + websiteHtml(design, mode) },
      ]);
    }
  }
});

test('bad inputs produce recoverable tool errors without disclosing other files', async () => {
  for (const args of [{}, { slug: '../secret' }, { slug: appDesigns[0].slug }, { slug: 'apple', file: 'x' },
    { slug: 3 }, { slug: 'apple', theme: null }, { slug: 'apple', theme: 'blue' }]) {
    const response = await result(await get(args));
    assert.equal(response.isError, true);
    assert.equal(response.content.length, 1);
  }
  assert.equal((await result(await call('list_website_designs', { extra: true }))).isError, true);
  await failure(await call('write_website_design', {}), 400, -32602);
  await failure(await rpc('other'), 200, -32601);
});

test('modern requests validate metadata and mirrors without any initialization', async () => {
  const modern = (method, params = {}, override) => rpc(method, {
    _meta: { 'io.modelcontextprotocol/protocolVersion': current, 'io.modelcontextprotocol/clientCapabilities': {} },
    ...params,
  }, { 'Mcp-Protocol-Version': current, 'Mcp-Method': method, ...override });
  const discovery = await result(await modern('server/discover'));
  assert.ok(discovery.supportedVersions.includes(current));
  assert.equal(discovery.resultType, 'complete');
  assert.ok(discovery._meta['io.modelcontextprotocol/serverInfo'].name);
  const params = { name: 'get_website_design', arguments: { slug: 'apple' } };
  const file = await result(await modern('tools/call', params, { 'Mcp-Name': params.name }));
  assert.equal(file.content.length, 2);
  await failure(await modern('tools/call', params), 400, -32020);
  await failure(await modern('tools/call', params, { 'Mcp-Name': 'list_website_designs' }), 400, -32020);
  await failure(await modern('ping', {}, { 'Mcp-Method': 'tools/list' }), 400, -32020);
  await failure(await modern('ping', { _meta: {} }), 400, -32602);
  await failure(await modern('invalid'), 404, -32601);
  const err = await failure(await rpc('ping', {}, { 'Mcp-Protocol-Version': 'unknown' }), 400, -32022);
  assert.ok(err.data.supported.includes(current));
});

test('origin, content negotiation and envelope checks reject invalid requests', async () => {
  for (const origin of ['null', 'https://www.claudeai.directory.example.org', 'http://localhost:3001']) {
    assert.equal((await rpc('ping', {}, { origin })).status, 403);
    assert.equal(GET(new Request(endpoint, { headers: { origin } })).status, 403);
  }
  await result(await rpc('ping', {}, { origin: new URL(endpoint).origin }));
  for (const method of [GET, DELETE]) {
    const response = method(new Request(endpoint));
    assert.equal(response.status, 405);
    assert.equal(response.headers.get('allow'), 'POST');
  }
  await failure(await rpc('ping', {}, { accept: 'application/json, text/event-stream;q=0' }), 406, -32600);
  await failure(await rpc('ping', {}, { 'content-type': 'text/plain' }), 415, -32600);
  await failure(await post('{'), 400, -32700);
  await failure(await post('a'.repeat(65537)), 413, -32600);
  for (const body of [null, [], {}, { method: 'ping', id: 0 }, { jsonrpc: '2.0', method: 'ping', id: null }]) {
    await failure(await post(body), 400, -32600);
  }
  await failure(await rpc('tools/call', []), 400, -32602);
  await failure(await rpc('initialize', {}), 400, -32602);
});
