/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, fetch, imports = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, {
    exports, fetch, process: { env: { NEXT_PUBLIC_API_URL: 'http://localhost:3000/api' } },
    window: { op: () => { throw new Error('Extension unavailable'); } },
    crypto: { randomUUID: () => 'local-test-id' }, localStorage: { getItem: () => 'local-test-id' },
    require: name => imports[name] ?? require(name),
  });
  return exports;
}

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
