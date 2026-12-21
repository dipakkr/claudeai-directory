/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const ts = require('typescript');

const { outputText } = ts.transpileModule(fs.readFileSync('src/lib/sponsor-rotation.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});

const sponsors = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/sponsors.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports: sponsors, URL });

function fixture({ storage = new Map(), random = 0, ids = ['a', 'b', 'c'] } = {}) {
  let now = 0, timer, intersect;
  const card = new EventTarget(), document = new EventTarget(), window = new EventTarget();
  const changes = [];
  document.hasFocus = () => !document.blurred;
  window.matchMedia = () => ({ matches: true });
  card.matches = selector => selector === ':hover' && card.hover;
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, document, window, require: () => sponsors, performance: { now: () => now },
    Math: Object.assign(Object.create(Math), { random: () => random }),
    sessionStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    IntersectionObserver: class {
      constructor(callback) { intersect = visible => callback([{ isIntersecting: visible, intersectionRatio: +visible }]); }
      observe() {}
      disconnect() {}
    },
    setTimeout(fn, delay) { assert.equal(timer, undefined); timer = { fn, at: now + delay }; return timer; },
    clearTimeout(handle) { if (timer === handle) timer = undefined; },
  });
  const campaigns = ids.map(campaign_id => ({ campaign_id, ends_at: campaign_id === 'old' ? '2000-01-01T00:00:00' : null }));
  const cycle = exports.createSponsorRotation(campaigns);
  function tick(ms) {
    const end = now + ms;
    while (timer && timer.at <= end) {
      const { fn, at } = timer;
      timer = undefined;
      now = at;
      fn();
    }
    now = end;
  }
  return {
    cycle, changes, card, document, window, tick,
    watch: () => cycle.watch(card, id => changes.push(id)),
    visible: value => intersect(value),
  };
}

test('random start, ordered ten-second turns, refresh follows the last shown campaign', () => {
  const storage = new Map();
  const f = fixture({ storage, random: 0.4 });
  const stop = f.watch();
  assert.equal(f.cycle.current(), 'b');
  f.tick(30000);
  assert.equal(storage.size, 0);
  f.visible(true);
  f.tick(9999);
  assert.deepEqual(f.changes, []);
  f.tick(1);
  assert.deepEqual(f.changes, ['c']);
  assert.equal(fixture({ storage }).cycle.current(), 'a');
  f.tick(20000);
  assert.deepEqual(f.changes, ['c', 'a', 'b']);
  stop();
  assert.equal(fixture({ storage }).cycle.current(), 'c');
});

test('scrolling away, hidden card or tab, blur and interaction preserve remaining time', () => {
  const f = fixture();
  const stop = f.watch();
  f.visible(true);
  f.tick(3000);
  stop();
  f.tick(12000);
  const cleanup = f.watch();
  f.visible(true);
  f.tick(2000);
  f.visible(false);
  f.tick(12000);
  f.visible(true);
  for (const [target, field, pause, resume] of [
    [f.document, 'hidden', 'visibilitychange', 'visibilitychange'],
    [f.window, 'blurred', 'blur', 'focus'],
    [f.card, 'hover', 'mouseenter', 'mouseleave'],
    [f.card, 'focused', 'focusin', 'focusout'],
  ]) {
    target[field] = true;
    target.dispatchEvent(new Event(pause));
    f.tick(12000);
    target[field] = false;
    target.dispatchEvent(new Event(resume));
  }
  f.tick(4999);
  assert.deepEqual(f.changes, []);
  f.tick(1);
  cleanup();
  f.visible(true);
  f.tick(30000);
  assert.deepEqual(f.changes, ['b']);
});

test('skips expired campaigns and works with storage disabled', () => {
  const f = fixture({ ids: ['a', 'old', 'b'], storage: null });
  f.watch();
  f.visible(true);
  f.tick(20000);
  assert.deepEqual(f.changes, ['b', 'a']);
  assert.equal(fixture({ ids: ['old'] }).cycle.current(), undefined);
  assert.equal(fixture({ ids: [] }).cycle.current(), undefined);
});

test('a single sponsor stays in place', () => {
  const f = fixture({ ids: ['a'] });
  f.watch();
  f.visible(true);
  f.tick(60000);
  assert.deepEqual(f.changes, []);
});
