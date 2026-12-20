/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const ts = require('typescript');
const { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } = require('next/constants');
const { unstable_getResponseFromNextConfig, getRedirectUrl, getRewrittenUrl } = require('next/experimental/testing/server');

const file = require.resolve('../next.config.ts');
const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
}).outputText;
const origin = 'https://example.test';

function config(env, phase = PHASE_DEVELOPMENT_SERVER) {
  const context = { exports: {}, process: { env }, require: createRequire(file) };
  vm.runInNewContext(source, context);
  return context.exports.default(phase);
}

function request(path) {
  return unstable_getResponseFromNextConfig({ url: origin + path, nextConfig: config({}) });
}

test('account, skill and launch requests use a single configured API in development and production', async () => {
  for (const phase of [PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD]) {
    for (const env of [
      { NEXT_PUBLIC_API_URL: 'https://api.claudeai.directory/api' },
      { API_INTERNAL_URL: 'https://api.claudeai.directory/', NEXT_PUBLIC_API_URL: 'https://other.invalid/api' },
    ]) {
      const endpoints = (await config(env, phase).rewrites()).filter(route => route.source.startsWith('/api/'));
      assert.equal(endpoints.length, 1);
      assert.equal(endpoints[0].source, '/api/:path*');
      assert.equal(endpoints[0].destination, 'https://api.claudeai.directory/api/:path*');
    }
  }
});

test('old gallery, submission and artifact URLs redirect to Explore with filters intact', async () => {
  for (const suffix of ['?format=images&access=saved&view=list', '/submit', '/product-launch-deck-01?slide=2']) {
    const response = await request('/examples' + suffix);
    assert.equal(response.status, 308);
    assert.equal(getRedirectUrl(response), origin + '/explore' + suffix);
  }
});

test('guide downloads and the new Explore paths bypass legacy redirects', async () => {
  for (const path of ['/explore', '/explore/submit', '/explore/product-launch-deck-01', '/examples/xlsx/budget.csv', '/examples/filesystem/monday.txt']) {
    assert.equal((await request(path)).status, 200, path);
  }
});

test('web design catalog, brand and preview bookmarks migrate with filters and theme intact', async () => {
  for (const suffix of ['', '?q=apple&saved=1', '/apple', '/apple/preview?theme=dark']) {
    const response = await request('/websites' + suffix);
    assert.equal(response.status, 308);
    assert.equal(getRedirectUrl(response), origin + '/web-design-systems' + suffix);
    assert.equal((await request('/web-design-systems' + suffix)).status, 200);
  }
});

test('older MCP clients and CLI downloads work without following redirects', async () => {
  for (const suffix of ['/mcp', '/apple/DESIGN.md?theme=dark', '/apple/index.html?theme=light']) {
    const response = await request('/websites' + suffix);
    assert.equal(getRedirectUrl(response), null);
    assert.equal(getRewrittenUrl(response), origin + '/web-design-systems' + suffix);
  }
});

test('the homepage and Explore use their own routes', async () => {
  for (const path of ['/', '/?q=slides', '/explore']) {
    const response = await request(path);
    assert.equal(getRewrittenUrl(response), null);
    assert.equal(getRedirectUrl(response), null);
  }
});

test('Launchline is grouped with websites and browser apps in Explore', () => {
  const file = require.resolve('../src/app/explore/artifacts.ts');
  const context = { exports: {} };
  const result = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(result.outputText, context);
  const example = context.exports.artifactExamples.find((item) => item.slug === 'launchline-release-checklist');
  assert.equal(example.format, 'websites');
  assert.match(example.description, /responsive web app/);
  assert.ok(example.preview.embedded);
});
