/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const code = ts.transpileModule(fs.readFileSync('src/app/studio/Engagement.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function setup(isLoading = false) {
  const effects = [], writes = [], requests = [];
  let stateIndex = 0;
  const context = { exports: {}, AbortController, require(name) {
    if (name === 'react') return {
      useEffect: effect => effects.push(effect),
      useState: initial => {
        const index = stateIndex++;
        return [initial, value => writes.push({ index, value })];
      },
    };
    if (name === '@/lib/analytics') return { trackSkillAction() {} };
    if (name === '@/lib/auth') return { useAuth: () => ({ user: null, isLoading }) };
    if (name === '@/components/auth/SignInDialog') return { useSignIn: () => ({}) };
    if (name === '@/lib/studio-commerce') return {
      studioRequest: (endpoint, body, signal) => new Promise((resolve, reject) => {
        requests.push({ endpoint, resolve, reject, signal });
        signal?.addEventListener('abort', () => reject(signal.reason));
      }),
    };
    if (name.endsWith('.css')) return { default: { note: 'note' } };
    if (name === 'lucide-react') return {};
    return require(name);
  } };
  vm.runInNewContext(code, context);
  context.exports.default({ slug: 'example-skill' });
  return { start: effects[0], writes, requests };
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test('cleanup does not abort the request or write a late success', async () => {
  const h = setup(), cleanup = h.start();
  cleanup();
  assert.ok(!h.requests[0].signal?.aborted);
  h.requests[0].resolve({ download_count: 1 });
  await flush();
  assert.equal(h.writes.length, 0);
});

test('effect replay keeps fresh data when the obsolete request finishes last', async () => {
  const h = setup(), cleanup = h.start();
  cleanup();
  h.start();
  h.requests[1].resolve({ download_count: 2 });
  await flush();
  h.requests[0].resolve({ download_count: 1 });
  await flush();
  assert.equal(h.writes.length, 2);
  assert.equal(h.writes[0].value.data.download_count, 2);
  assert.equal(h.writes[0].value.slug, 'example-skill');
  assert.equal(h.writes[0].value.owner, 'guest');
});

test('late failures are ignored while active failures retain the retry state', async () => {
  const h = setup(), cleanup = h.start();
  cleanup();
  h.requests[0].reject(new DOMException('Canceled', 'AbortError'));
  await flush();
  assert.equal(h.writes.length, 0);
  h.start();
  h.requests[1].reject(new Error('Network unavailable'));
  await flush();
  assert.equal(h.writes.length, 1);
  assert.equal(h.writes[0].index, 2);
  assert.equal(h.writes[0].value.slug, 'example-skill');
});

test('waits for authentication before requesting account-specific activity', () => {
  const h = setup(true);
  assert.equal(h.start(), undefined);
  assert.equal(h.requests.length, 0);
});
