/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, fetch, imports = {}, globals = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, {
    exports, fetch, process: { env: { NEXT_PUBLIC_API_URL: 'http://localhost:3000/api' } },
    window: { op: () => { throw new Error('Extension unavailable'); } },
    crypto: { randomUUID: () => 'local-test-id' }, localStorage: { getItem: () => 'local-test-id' },
    require: name => imports[name] ?? require(name),
    ...globals,
  });
  return exports;
}

function loadTracker(sent) {
  const doc = { visibilityState: 'hidden', addEventListener: (_, fn) => { doc.changed = fn; } };
  let intersect;
  const { useSponsorTracking } = load('src/hooks/useSponsorTracking.ts', (_, options) => {
    sent.push(JSON.parse(options.body));
    return Promise.resolve();
  }, {
    react: { useMemo: fn => fn(), useCallback: fn => fn, useRef: () => ({ current: {} }), useEffect: fn => fn() },
    'next/navigation': { usePathname: () => '/' },
  }, {
    document: doc, clearTimeout,
    IntersectionObserver: class {
      constructor(fn) { intersect = ratio => fn([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]); }
      observe() {}
    },
  });
  return { useSponsorTracking, doc, observing: () => Boolean(intersect), intersect: ratio => intersect(ratio) };
}

test('sitewide card counts visible campaigns once per page and only sends section names', () => {
  const sent = [];
  const { useSponsorTracking, doc, intersect } = loadTracker(sent);
  const paths = ['/skills/one', '/skills/two', '/anthropic-claude-release-timelines', '/dashboard/private', '/blog/post', '/explore'];
  paths.forEach((pathname, i) => {
    const view = { pathname, id: 'page-' + i, seen: new Set() };
    doc.visibilityState = 'hidden';
    const link = useSponsorTracking('a', 5, 'desktop', view, 'floating');
    intersect(1);
    assert.equal(sent.length, 2 * i);
    doc.visibilityState = 'visible';
    doc.changed();
    intersect(0);
    intersect(1);
    link.onClick();
    const repeated = useSponsorTracking('a', 5, 'mobile', view, 'floating');
    intersect(1);
    repeated.onClick();
  });
  assert.equal(sent.length, 12);
  assert.ok(sent.every(row => row.placement === 'floating' && !JSON.stringify(row).includes('/')));
  assert.deepEqual(sent.filter(row => row.event === 'impressions').map(row => row.page),
    ['skills', 'skills', 'timeline', 'other', 'blog', 'explore']);
});

test('one homepage delivery per campaign plus one visible floating card, sharing clicks', () => {
  const sent = [];
  const view = { pathname: '/', id: 'one-homepage-visit', seen: new Set() };
  const { useSponsorTracking, doc, intersect, observing } = loadTracker(sent);
  const wall = useSponsorTracking('a', 5, () => 'mobile', view, 'wall');
  useSponsorTracking('b', 4, 'mobile', view, 'wall');
  useSponsorTracking('a', 5, 'desktop', view, 'wall');
  assert.equal(observing(), false);
  const floating = useSponsorTracking('a', 5, 'desktop', view, 'floating');
  intersect(1);
  intersect(0);
  doc.visibilityState = 'visible';
  doc.changed();
  assert.equal(sent.length, 2);
  intersect(1);
  intersect(0);
  intersect(1);
  floating.onClick();
  wall.onClick();
  assert.deepEqual(sent.map(e => [e.campaign_id, e.event, e.placement, e.surface]), [
    ['a', 'impressions', 'wall', 'mobile'],
    ['b', 'impressions', 'wall', 'mobile'],
    ['a', 'impressions', 'floating', 'desktop'],
    ['a', 'clicks', 'floating', 'desktop'],
  ]);
});

for (const mode of ['reject', 'throw']) {
  test('analytics and sponsor navigation tolerate ' + mode + ' from a fetch handler', async () => {
    const calls = [];
    const fetch = (url, options) => {
      calls.push({ url, body: JSON.parse(options.body) });
      if (mode === 'throw') throw new TypeError('Failed to fetch');
      return Promise.reject(new TypeError('Failed to fetch'));
    };
    const analytics = load('src/lib/analytics.ts', fetch);
    assert.doesNotThrow(() => analytics.track('search_performed', { query: 'a'.repeat(250) }));
    assert.equal(calls[0].body.query.length, 200);
    const view = { pathname: '/', id: 'shared-view', seen: new Set() };
    const hooks = load('src/hooks/useSponsorTracking.ts', fetch, {
      react: { useMemo: fn => fn(), useCallback: fn => fn, useRef: () => ({ current: null }), useEffect: () => {} },
      'next/navigation': { usePathname: () => '/' },
    });
    const first = hooks.useSponsorTracking('campaign', 0, 'desktop', view);
    assert.doesNotThrow(() => first.onClick());
    assert.doesNotThrow(() => first.onClick());
    assert.equal(calls.length, 2, 'one analytics event and one deduplicated sponsor click');
    assert.match(calls[1].url, /\/sponsors\/events$/);
    assert.equal(calls[1].body.page, 'home');
    await new Promise(resolve => setImmediate(resolve));
  });
}
