/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/components/directory/directory-routes.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { isDirectoryRoute, primaryPrefetchRoutes } = context.exports;
const packSlugs = JSON.parse(fs.readFileSync('src/data/studio/packs.json', 'utf8')).map(p => p.slug);

test('main directory and public detail routes share one persistent frame', () => {
  for (const path of ['/', '/skills', '/skills/editorial-illustration', '/mcp', '/mcp/github', '/explore', '/explore/example/', '/launches', '/launches/submit', '/launches/example', '/members', '/u/alex', '/stats', '/web-design', '/web-design/startup-launch', '/web-design-systems', '/web-design-systems/example', '/guides/example/lesson']) {
    assert.equal(isDirectoryRoute(path, packSlugs), true, path);
  }
});
test('standalone legacy, account, billing and editor routes do not gain the preview frame', () => {
  for (const path of ['/dashboard', '/pricing', '/starter-kit', '/login', '/skills/packs', '/skills/community', '/skills/library', '/skills/for', '/skills/for/marketing', '/launches/example/edit', '/launches/example/analytics', '/web-design-systems/example/preview', ...packSlugs.map(slug => `/skills/${slug}`)]) {
    assert.equal(isDirectoryRoute(path, packSlugs), false, path);
  }
});
test('only the essential high-intent collection routes prefetch automatically', () => {
  assert.deepEqual([...primaryPrefetchRoutes], ['/skills', '/explore', '/mcp', '/launches']);
  assert.ok([...primaryPrefetchRoutes].every(path => isDirectoryRoute(path, packSlugs)));
});
