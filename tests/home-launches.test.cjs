/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(file) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const context = { exports: {}, URL, require(name) {
    if (name === '@/lib/home-community') return load('src/lib/home-community.ts');
    if (name === '@/lib/launch-options') return load('src/lib/launch-options.ts');
    if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_, key) => key }) };
    if (name === '@/components/launches/LaunchListRow') return {
      LaunchLogo: () => null, TodayDelta: () => null, launchCategory: p => p.category || 'Claude app',
    };
    if (name === '@/components/launches/LaunchVoteButton') return {
      LaunchVoteButton: ({ project }) => React.createElement('button', null, project.upvotes),
    };
    return require(name);
  } };
  vm.runInNewContext(code, context);
  return context.exports;
}

const HomeLaunches = load('src/components/home/HomeLaunches.tsx').default;
const project = (id, overrides = {}) => ({
  id, title: id, description: 'A community launch', author_id: 'maker', status: 'listed',
  app_url: `https://${id}.test`, upvotes: 0, featured: false, images: [], tech_stack: [],
  skills_used: [], created_at: '2026-10-01T00:00:00Z', ...overrides,
});
const render = projects => renderToStaticMarkup(React.createElement(HomeLaunches, { projects, unavailable: false }));
const ids = html => [...html.matchAll(/data-launch-impression="([^"]+)"/g)].map(match => match[1]);

test('homepage puts verified launches ahead of unverified featured, paid, promoted and popular launches before taking ten', () => {
  const projects = [
    ...Array.from({ length: 11 }, (_, i) => project(`unverified-${i}`, {
      featured: true, paid_listing: true, featured_until: '2099-01-01T00:00:00Z', upvotes: 1000 - i,
    })),
    project('badge', { badge_verified: true, upvotes: 2 }),
    project('admin', { admin_verified: true, upvotes: 3 }),
    project('draft', { badge_verified: true, status: 'pending_badge' }),
  ];
  const original = JSON.stringify(projects);
  const shown = ids(render(projects));
  assert.equal(shown.length, 10);
  assert.deepEqual(shown.slice(0, 3), ['admin', 'badge', 'unverified-0']);
  assert.ok(!shown.includes('draft'));
  assert.equal(JSON.stringify(projects), original);
});

test('homepage preserves featured, promotion, vote and recency ranking inside each verification group', () => {
  const shown = ids(render([
    project('old', { badge_verified: true, upvotes: 10 }),
    project('recent', { badge_verified: true, upvotes: 10, listed_at: '2026-11-20T00:00:00Z' }),
    project('featured', { admin_verified: true, featured: true }),
    project('promoted', { badge_verified: true, featured_until: '2099-01-01T00:00:00Z' }),
    project('unverified', { featured: true, upvotes: 500 }),
  ]));
  assert.deepEqual(shown, ['featured', 'promoted', 'recent', 'old', 'unverified']);
});

test('Added date uses publication time, falls back to creation and omits unusable dates', () => {
  const html = render([
    project('published', { listed_at: '2026-11-24T13:00:00Z' }),
    project('legacy'),
    project('invalid-published', { listed_at: 'bad date' }),
    project('no-date', { listed_at: 'bad date', created_at: 'bad date' }),
    project('utc-legacy', { listed_at: '2026-11-24T00:00:00' }),
  ]);
  assert.match(html, /<time[^>]+dateTime="2026-11-24T13:00:00.000Z">Added Nov 24, 2026<\/time>/);
  assert.equal((html.match(/Added Oct 1, 2026/g) || []).length, 2);
  assert.match(html, /dateTime="2026-11-24T00:00:00.000Z">Added Nov 24, 2026<\/time>/);
  assert.equal((html.match(/<time /g) || []).length, 4);
  assert.doesNotMatch(html, /Invalid Date/);
  assert.match(html, /Explore all launches/);
});
