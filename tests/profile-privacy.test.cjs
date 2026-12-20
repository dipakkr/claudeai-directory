/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, imports = {}, globals = {}) {
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const context = { exports: {}, require: (name) => imports[name] ?? require(name), ...globals };
  vm.runInNewContext(output, context);
  return context.exports;
}

function find(node, predicate) {
  if (!node || typeof node !== 'object') return null;
  if (predicate(node)) return node;
  const children = [node.props?.children].flat(Infinity);
  for (const child of children) { const found = find(child, predicate); if (found) return found; }
  return null;
}

function visibility({ hidden = false, fail = false, viewOnly = false } = {}) {
  const state = []; let index = 0; const updates = []; const successes = []; const invalidations = [];
  let refreshes = 0;
  const user = { username: 'member', profile_hidden: hidden };
  const control = load('src/components/dashboard/ProfileVisibilityControl.tsx', {
    react: { useState(initial) { const slot = index++; if (!(slot in state)) state[slot] = initial; return [state[slot], value => { state[slot] = value; }]; } },
    '@/lib/auth': { useAuth: () => ({ viewOnly, updateProfile: async data => {
      updates.push(data); if (fail) throw new Error('Network failed'); Object.assign(user, data);
    } }) },
    'next/navigation': { useRouter: () => ({ refresh: () => { refreshes++; } }) },
    '@tanstack/react-query': { useQueryClient: () => ({ invalidateQueries: value => { invalidations.push(value); } }) },
    sonner: { toast: { success: value => successes.push(value) } },
    'lucide-react': { Loader2: 'loader' },
  });
  const render = () => { index = 0; return control.ProfileVisibilityControl({ user }); };
  return { render, updates, successes, invalidations, refreshes: () => refreshes };
}

test('hide and restore save only privacy, update status, and refresh member views', async () => {
  const view = visibility();
  assert.equal(find(view.render(), n => n.props?.role === 'status').props.children, 'Profile public');
  await find(view.render(), n => n.type === 'button').props.onClick();
  assert.equal(view.updates[0].profile_hidden, true);
  assert.equal(Object.keys(view.updates[0]).join(), 'profile_hidden');
  assert.equal(find(view.render(), n => n.props?.role === 'status').props.children, 'Profile hidden');
  await find(view.render(), n => n.type === 'button').props.onClick();
  assert.equal(view.updates[1].profile_hidden, false);
  assert.equal(view.successes.length, 2);
  assert.equal(view.invalidations.length, 2);
  assert.equal(view.refreshes(), 2);
});

test('failure stays public and provides a retry; read-only admin views cannot mutate', async () => {
  const view = visibility({ fail: true });
  await find(view.render(), n => n.type === 'button').props.onClick();
  assert.equal(find(view.render(), n => n.props?.role === 'status').props.children, 'Profile public');
  assert.match(find(view.render(), n => n.props?.role === 'alert').props.children, /try again/);
  assert.equal(find(view.render(), n => n.type === 'button').props.disabled, false);
  assert.equal(view.successes.length, 0);
  const readOnly = visibility({ viewOnly: true });
  const button = find(readOnly.render(), n => n.type === 'button');
  assert.equal(button.props.disabled, true);
  await button.props.onClick();
  assert.equal(readOnly.updates.length, 0);
});

test('profile fetches bypass Next cache without conflicting revalidation settings', async () => {
  const calls = []; let status = 200;
  const api = load('src/lib/server/api.ts', {}, {
    process: { env: { NEXT_PUBLIC_API_URL: 'http://example.test/api' } }, console: { error() {} },
    fetch: async (url, options) => {
      calls.push({ url, options });
      return { ok: status === 200, status, json: async () => ({ _id: 'member' }), text: async () => 'missing' };
    },
  });
  assert.equal((await api.serverFetch('/users/member', { cache: 'no-store' })).id, 'member');
  assert.equal(calls[0].options.cache, 'no-store');
  assert.equal(calls[0].options.next, undefined);
  status = 404;
  await assert.rejects(api.serverFetch('/users/member', { cache: 'no-store' }), error => error.status === 404);
  await assert.rejects(api.serverFetch('/users/member', { cache: 'no-store' }), error => error.status === 404);
  assert.equal(calls.length, 3);
});

test('hidden profiles render not found, but an API outage remains an error', async () => {
  class ServerApiError extends Error { constructor(status) { super(); this.status = status; } }
  let status = 404;
  const page = load('src/app/u/[username]/page.tsx', {
    '@/lib/seo': load('src/lib/seo.ts'),
    react: { cache: fn => fn },
    'next/navigation': { notFound: () => { throw new Error('NOT_FOUND'); } },
    '@/lib/server/api': { ServerApiError, serverFetch: async (_url, options) => {
      assert.equal(options.cache, 'no-store'); throw new ServerApiError(status);
    } },
    './ProfilePageClient': () => null,
    '@/components/directory/ResourceFrame': () => null,
  });
  const props = { params: Promise.resolve({ username: 'hidden' }) };
  const metadata = await page.generateMetadata(props);
  assert.equal(metadata.robots.index, false);
  await assert.rejects(page.default(props), /NOT_FOUND/);
  status = 503;
  await assert.rejects(page.default(props), error => error.status === 503);
});
