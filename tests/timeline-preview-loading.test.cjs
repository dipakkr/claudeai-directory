/* eslint-disable @typescript-eslint/no-require-imports -- node:test uses CommonJS. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const code = ts.transpileModule(fs.readFileSync('src/app/anthropic-claude-release-timelines/defer-preview.ts', 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;

function browser(readyState = 'loading', supportsIdle = true) {
  const listeners = new Set();
  const idle = new Map();
  const timers = new Map();
  let nextId = 0;
  const context = { exports: {}, document: { readyState }, window: {
    addEventListener(event, cb) { assert.equal(event, 'load'); listeners.add(cb); },
    removeEventListener(event, cb) { assert.equal(event, 'load'); listeners.delete(cb); },
    setTimeout(cb, delay) { const id = ++nextId; timers.set(id, { cb, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
  } };
  if (supportsIdle) {
    context.window.requestIdleCallback = (cb) => { const id = ++nextId; idle.set(id, cb); return id; };
    context.window.cancelIdleCallback = (id) => idle.delete(id);
  }
  vm.runInNewContext(code, context);
  return {
    schedule: context.exports.afterPageLoadAndIdle, listeners, idle, timers,
    load() { context.document.readyState = 'complete'; for (const cb of [...listeners]) { listeners.delete(cb); cb(); } },
    runIdle() { for (const [id, cb] of [...idle]) { idle.delete(id); cb(); } },
  };
}

test('preview work waits for full load and then a browser idle callback', () => {
  const b = browser(); let calls = 0;
  b.schedule(() => calls++);
  assert.equal(calls, 0);
  assert.equal(b.idle.size, 0);
  b.load();
  assert.equal(calls, 0);
  b.runIdle();
  assert.equal(calls, 1);
});

test('DOMContentLoaded is insufficient while dependent page resources are loading', () => {
  const b = browser('interactive'); let calls = 0;
  b.schedule(() => calls++);
  b.runIdle();
  assert.equal(calls, 0);
  assert.equal(b.listeners.size, 1);
  b.load(); b.runIdle();
  assert.equal(calls, 1);
});

test('mounting after load still waits for idle instead of starting immediately', () => {
  const b = browser('complete'); let calls = 0;
  b.schedule(() => calls++);
  assert.equal(b.listeners.size, 0);
  assert.equal(calls, 0);
  b.runIdle();
  assert.equal(calls, 1);
});

test('browsers without idle callbacks use a short delay only after full load', () => {
  const b = browser('loading', false); let calls = 0;
  b.schedule(() => calls++);
  assert.equal(b.timers.size, 0);
  b.load();
  const timer = [...b.timers.values()][0];
  assert.equal(timer.delay, 500);
  assert.equal(calls, 0);
  timer.cb();
  assert.equal(calls, 1);
});

test('leaving the viewport or unmounting before page load cancels the work', () => {
  const b = browser(); let calls = 0;
  const cancel = b.schedule(() => calls++);
  cancel(); b.load(); b.runIdle();
  assert.equal(b.listeners.size, 0);
  assert.equal(calls, 0);
});

test('cancellation removes idle and timer work and ignores callbacks already queued', () => {
  for (const supportsIdle of [true, false]) {
    const b = browser('complete', supportsIdle); let calls = 0;
    const cancel = b.schedule(() => calls++);
    const queued = supportsIdle ? [...b.idle.values()][0] : [...b.timers.values()][0].cb;
    cancel(); queued();
    assert.equal(b.idle.size + b.timers.size, 0);
    assert.equal(calls, 0);
  }
});
