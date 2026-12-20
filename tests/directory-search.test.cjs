/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(name) {
  const file = name.replace(/^@\//, 'src/') + '.ts';
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: load }, { filename: file });
  return exports;
}
const search = load('@/lib/directory-search');
const entries = [
  { kind: 'Web design system', title: 'Apple', href: '/web-design-systems/apple' },
  { kind: 'App design', title: 'Apple Music', href: '/apps/apple-music' },
  { kind: 'Artifact', title: 'Café launch film', href: '/explore/cafe', keywords: 'video' },
  { kind: 'Skill', title: 'Product Launch Site', href: '/skills/product-launch-site', keywords: 'websites landing pages' },
  { kind: 'Agent', title: 'Code Reviewer', href: '/agents/code-reviewer', keywords: 'GitHub' },
  { kind: 'MCP server', title: 'GitHub', href: '/mcp/github' },
  ...search.guideEntries,
];
const paths = q => Array.from(search.searchDirectory(entries, q), hit => hit.href);

test('matches across catalogs, prefers titles, and understands resource types', () => {
  assert.deepEqual(paths('Github'), ['/mcp/github', '/agents/code-reviewer']);
  assert.deepEqual(paths('GitHub MCP'), ['/mcp/github']);
  assert.deepEqual(paths('Apple'), ['/web-design-systems/apple', '/apps/apple-music']);
  assert.deepEqual(paths('web design'), ['/web-design-systems/apple']);
  assert.deepEqual(paths('app design'), ['/apps/apple-music']);
  assert.deepEqual(paths('landing page'), ['/skills/product-launch-site', '/claude-for-marketing']);
  assert.deepEqual(paths('CAFE video'), ['/explore/cafe']);
  assert.deepEqual(paths('code-rev'), ['/agents/code-reviewer']);
});

test('ignores short, empty and unmatched searches', () => {
  for (const query of ['x', '', '  ', '!!!', 'unmatched query']) assert.deepEqual(paths(query), []);
});

test('finds Claude guides by topic, task or resource type', () => {
  assert.deepEqual(paths('claude for seo'), ['/claude-for-seo']);
  assert.deepEqual(paths('SEO guide'), ['/claude-for-seo']);
  assert.deepEqual(paths('sales follow up'), ['/claude-for-sales']);
  assert.deepEqual(paths('campaign plan'), ['/claude-for-marketing']);
});

test('deduplicates by destination, caps results and sends no search metadata', () => {
  const matches = Array.from({ length: 14 }, (_, i) => ({ ...entries[4], href: '/agents/' + i }));
  const results = search.searchDirectory([entries[4], entries[4], ...matches], 'reviewer');
  assert.equal(results.length, 8);
  assert.equal(new Set(results.map(hit => hit.href)).size, 8);
  assert.deepEqual(Object.keys(results[0]).sort(), ['href', 'kind', 'title']);
});
