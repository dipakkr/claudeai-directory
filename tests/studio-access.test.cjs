/* eslint-disable @typescript-eslint/no-require-imports -- Isolated node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const code = ts.transpileModule(fs.readFileSync('src/app/studio/useCommerce.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const flush = () => new Promise(resolve => setImmediate(resolve));

function setup() {
  const auth = { user: { id: 'a' }, isLoading: false, viewOnly: false };
  const requests = [], slots = [];
  const window = new EventTarget(), document = new EventTarget();
  document.hasFocus = () => true;
  let cursor, token = 'first';
  function memo(init, deps) {
    const i = cursor++;
    if (!slots[i] || deps.some((value, k) => value !== slots[i].deps[k])) {
      slots[i]?.cleanup?.();
      slots[i] = { value: init(), deps };
    }
    return slots[i];
  }
  const react = {
    useCallback: (fn, deps) => memo(() => fn, deps).value,
    useMemo: (fn, deps) => memo(fn, deps).value,
    useEffect(fn, deps) { const effect = memo(fn, deps); effect.cleanup = effect.value; },
    useSyncExternalStore: (_, read) => read(),
    useState(initial) {
      const slot = memo(() => initial, []);
      return [slot.value, v => { slot.value = typeof v === 'function' ? v(slot.value) : v; }];
    },
  };
  const imports = {
    react, '@/lib/auth': { useAuth: () => auth }, '@/lib/auth-session': { TOKEN_KEY: 'fixture' },
    '@/lib/api': { api: { getToken: () => 'first' } },
    '@/lib/studio-commerce': {
      commerceError: e => e.message,
      studioRequest: path => new Promise((resolve, reject) => requests.push({ path, resolve, reject })),
    },
  };
  const exports = {};
  vm.runInNewContext(code, { exports, require: id => imports[id], document, window, localStorage: { getItem: () => token } });
  const render = () => { cursor = 0; return exports.useCommerce(); };
  return { auth, window, document, requests, render, storage: next => { token = next; } };
}

test('one fresh check per tab return and no retained entitlement on failed recheck', async () => {
  const { requests, window, document, render } = setup();
  assert.equal(render().loading, true);
  requests[0].resolve({ products: [] });
  requests[1].resolve({ skills: ['first'] });
  await flush();
  assert.deepEqual(render().library.skills, ['first']);
  window.dispatchEvent(new Event('focus'));
  assert.equal(render().loading, false);
  window.dispatchEvent(new Event('blur'));
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(render().library, undefined);
  window.dispatchEvent(new Event('focus'));
  assert.equal(render().loading, true);
  assert.deepEqual(requests.map(r => r.path), ['/config', '/library', '/config', '/library']);
  requests[2].resolve({ products: [] });
  requests[3].reject(new Error('denied'));
  await flush();
  assert.equal(render().libraryError, 'denied');
  assert.equal(render().library, undefined);
});

test('auth recovery and same-ID sign-in invalidate old access and late responses', async () => {
  const { requests, auth, render } = setup();
  render();
  requests[0].resolve({ products: [] });
  requests[1].resolve({ skills: ['a'] });
  await flush();
  assert.ok(render().library);
  auth.isLoading = true;
  assert.equal(render().library, undefined);
  auth.isLoading = false;
  auth.user = null;
  assert.equal(render().loading, false);
  assert.equal(requests.length, 2);
  auth.user = { id: 'a' };
  assert.equal(render().library, undefined);
  auth.user = { id: 'b' };
  assert.equal(render().library, undefined);
  requests[3].resolve({ skills: ['b'] });
  requests[2].resolve({ skills: ['a'] });
  await flush();
  assert.deepEqual(render().library.skills, ['b']);
  auth.viewOnly = true;
  assert.equal(render().library, undefined);
});

test('cross-tab sign-out and account switch fail closed, tab-scoped view remains separate', async () => {
  const { requests, auth, render, storage } = setup();
  render();
  requests[0].resolve({ products: [] });
  requests[1].resolve({ skills: ['a'] });
  await flush();
  assert.ok(render().library);
  for (const next of [null, 'other']) {
    storage(next);
    const result = render();
    assert.equal(result.needsReload, true);
    assert.equal(result.library, undefined);
    assert.equal(result.config, undefined);
    assert.equal(requests.length, 2);
  }
  auth.viewOnly = true;
  assert.equal(render().needsReload, false);
  assert.equal(render().library, undefined);
});
