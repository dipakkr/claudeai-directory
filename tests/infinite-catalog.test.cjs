const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const compile = file => ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const query = { exports: {}, URLSearchParams };
vm.runInNewContext(compile('src/data/studio/catalog-query.ts'), query);

function setup() {
 const states = [], refs = [], requests = [], effects = [];
 let stateIndex, refIndex, first = true, writes = 0;
 const context = { exports: {}, AbortController, fetch: (url, options) => new Promise((resolve, reject) => requests.push({ url, ...options, resolve, reject })), require(name) {
  if (name.endsWith('catalog-query')) return query.exports;
  if (name === 'react') return {
   useState(initial) { const index = stateIndex++; if (first) states[index] = initial; return [states[index], value => { writes++; states[index] = typeof value === 'function' ? value(states[index]) : value; }]; },
   useRef(initial) { const index = refIndex++; if (first) refs[index] = { current: initial }; return refs[index]; },
   useEffect(effect) { if (first) effects.push(effect); },
   useCallback: callback => callback,
  };
  throw new Error(name);
 } };
 vm.runInNewContext(compile('src/app/studio/useInfiniteCatalog.ts'), context);
 const filters = { q: 'robot', output: ['Video'], tag: [], role: [], palette: [], sort: 'newest' };
 const render = () => { stateIndex = refIndex = 0; const result = context.exports.default([{ id: 'one' }], 1, 3, filters); first = false; return result; };
 const initial = render(); const cleanup = effects[0]();
 const respond = (index, page, items, ok = true) => requests[index].resolve({ ok, json: async () => ({ page, items }) });
 return { initial, render, cleanup, requests, respond, writes: () => writes };
}

test('concurrent triggers fetch one next batch, retain filters, deduplicate and stop at the end', async () => {
 const h = setup();const first = h.initial.loadMore();await h.initial.loadMore();
 assert.equal(h.requests.length, 1);
 assert.equal(h.requests[0].url, '/api/skills/catalogue?q=robot&output=Video&page=2');
 h.respond(0, 2, [{ id: 'one' }, { id: 'two' }]);await first;
 const second = h.render();assert.equal(second.batches.length, 2);assert.equal(second.batches[1].items.length, 1);
 const next = second.loadMore();h.respond(1, 3, [{ id: 'three' }]);await next;
 assert.equal(h.render().hasMore, false);await second.loadMore();assert.equal(h.requests.length, 2);
});

test('failed fetch retains visible cards and an explicit retry requests the same page', async () => {
 const h = setup();const first = h.initial.loadMore();h.respond(0, 2, [], false);await first;
 const error = h.render();assert.equal(error.error, true);assert.equal(error.loading, false);assert.equal(error.batches.length, 1);
 const retry = error.loadMore();assert.equal(h.requests[1].url, h.requests[0].url);
 h.respond(1, 2, [{ id: 'two' }]);await retry;
 assert.equal(h.render().error, false);assert.equal(h.render().batches.length, 2);
});

test('unmount/filter replacement aborts the request and ignores late completion', async () => {
 const h = setup();const pending = h.initial.loadMore();h.cleanup();const writes = h.writes();
 assert.equal(h.requests[0].signal.aborted, true);
 h.respond(0, 2, [{ id: 'stale' }]);await pending;
 assert.equal(h.writes(), writes);assert.equal(h.render().batches.length, 1);
});

test('clamped or empty page responses fail safely without advancing or appending', async () => {
 for (const [page, items] of [[1, [{ id: 'one' }]], [2, []]]) {
  const h = setup();const pending = h.initial.loadMore();h.respond(0, page, items);await pending;
  const state = h.render();assert.equal(state.error, true);assert.equal(state.batches.length, 1);
  assert.match(state.nextHref, /page=2/);
 }
});

test('effect replay can load again after cancellation without surfacing an AbortError', async () => {
 const h = setup();const first = h.initial.loadMore();h.cleanup();
 const second = h.initial.loadMore();h.requests[0].reject(new DOMException('Aborted', 'AbortError'));
 h.respond(1, 2, [{ id: 'two' }]);await Promise.all([first, second]);
 assert.equal(h.render().error, false);assert.equal(h.render().loading, false);assert.equal(h.render().batches.length, 2);
});
