/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { QueryClient } = require('@tanstack/react-query');

const source = ts.transpileModule(fs.readFileSync('src/hooks/use-members.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const fullPage = { members: Array.from({ length: 24 }, (_, id) => ({ id: String(id) })), total: 1467 };
const filters = { search: 'designer', sort: 'name' };

function setup() {
  const requests = [];
  const context = { exports: {}, require(name) {
    if (name === '@tanstack/react-query') return { useInfiniteQuery: options => options };
    if (name === '@/lib/api') return { api: { get: async (url, params) => {
      requests.push({ url, ...params });
      return fullPage;
    } } };
    throw new Error(name);
  } };
  vm.runInNewContext(source, context);
  return { ...context.exports, requests };
}

test('guest preview ignores filters and pages and caps both server and refreshed data at nine', async () => {
  const { useMembers, memberPreview, requests } = setup();
  const preview = memberPreview(fullPage);
  const guest = useMembers(filters, false, preview);
  assert.equal(guest.initialData.pages[0].members.length, 9);
  assert.equal(preview.total, 1467);
  const refreshed = await guest.queryFn({ pageParam: 7 });
  assert.deepEqual(requests, [{ url: '/users', page: '1', per_page: '9', sort: 'recent' }]);
  assert.deepEqual(refreshed.members, fullPage.members.slice(0, 9));
  assert.equal(guest.getNextPageParam(refreshed, [refreshed], 1), undefined);
});

test('sign-in starts a separate full page and keeps search, sorting and infinite loading', async () => {
  const { useMembers, memberPreview, requests } = setup();
  const preview = memberPreview(fullPage);
  const signedIn = useMembers(filters, true, preview);
  assert.notDeepEqual(signedIn.queryKey, useMembers(filters, false, preview).queryKey);
  assert.equal(signedIn.initialData, undefined);
  const first = await signedIn.queryFn({ pageParam: signedIn.initialPageParam });
  assert.deepEqual(requests, [{ url: '/users', page: '1', per_page: '24', ...filters }]);
  assert.equal(signedIn.getNextPageParam(first, [first], 1), 2);
  assert.equal(signedIn.getNextPageParam(first, [first, first], 2), undefined);
});

test('signed-in portraits and the first unfiltered directory page share a request', async () => {
  const { recentMembersQuery, useMembers, requests } = setup();
  const client = new QueryClient();
  const directory = useMembers({ search: '', sort: 'recent' }, true, null);
  const [portraits, first] = await Promise.all([
    client.fetchQuery(recentMembersQuery),
    directory.queryFn({ client, pageParam: 1 }),
  ]);
  assert.equal(portraits, first);
  assert.equal(requests.length, 1);
  client.clear();
});

test('infinite browsing stops on the last unique profile, empty results or repeated pages', () => {
  const { useMembers, uniqueMembers } = setup();
  const { getNextPageParam } = useMembers(filters, true, null);
  const first = { ...fullPage, total: 25 };
  const final = { members: [{ id: '23' }, { id: '24' }], total: 25 };
  const empty = { members: [], total: 25 };
  assert.equal(getNextPageParam(first, [first], 1), 2);
  assert.equal(getNextPageParam(final, [first, final], 2), undefined);
  assert.equal(uniqueMembers([first, final]).length, 25);
  assert.equal(getNextPageParam(empty, [first, empty], 2), undefined);
  assert.equal(getNextPageParam(first, [first, first], 2), undefined);
});
