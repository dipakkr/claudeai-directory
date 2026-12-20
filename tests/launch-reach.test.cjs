/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function loadReach({ days = 7, data, isPending = false, isError = false } = {}) {
  let key;
  const context = { exports: {}, require(name) {
    if (name === 'react') return { ...React, useState: () => [days, () => {}] };
    if (name === '@tanstack/react-query') return { useQuery: options => { key = options.queryKey; return { data, isPending, isError }; } };
    if (name.endsWith('.css')) return {};
    return require(name);
  } };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/launches/LaunchReach.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, context);
  return { ...context.exports, key: () => key };
}
const fixture = { days: 7, tracking_since: null, summary: { page_views: { range: 1234, source: 'openpanel' }, visitors: { range: 345, source: 'openpanel' }, listing_views: { range: 8 }, installs: { range: 0 } } };

test('activity card renders actual period-specific metrics, including a recorded zero', () => {
  const reach = loadReach({ data: fixture });
  const html = renderToStaticMarkup(React.createElement(reach.default));
  assert.match(html, /Site-wide · last 7 days/);
  assert.match(html, /aria-label="Last 7 days" aria-pressed="true"/);
  assert.match(html, /Page views<\/dt><dd>1,234<\/dd>/);
  assert.match(html, /Install actions<\/dt><dd>0<\/dd>/);
  assert.deepEqual(Array.from(reach.key()), ['stats', 'open', 7]);
  const month = loadReach({ days: 30, data: { ...fixture, days: 30 } });
  const monthHtml = renderToStaticMarkup(React.createElement(month.default));
  assert.match(monthHtml, /aria-label="Last 30 days" aria-pressed="true"/);
  assert.match(monthHtml, /href="\/stats\?range=30d"/);
  assert.deepEqual(Array.from(month.key()), ['stats', 'open', 30]);
});

test('untracked, invalid or mismatched metrics are not replaced with imaginary zeroes', () => {
  const reach = loadReach({ days: 30, data: fixture });
  const mismatch = renderToStaticMarkup(React.createElement(reach.default));
  assert.doesNotMatch(mismatch, /1,234|<dd>0<\/dd>/);
  assert.match(mismatch, /Activity data is temporarily unavailable/);
  const metrics = reach.launchReachMetrics({ ...fixture, summary: { visitors: { range: 0 }, page_views: { range: 10 }, installs: { range: -2 } } }, 7);
  assert.ok(metrics.every(metric => metric.value === undefined));
  const error = loadReach({ isError: true });
  assert.match(renderToStaticMarkup(React.createElement(error.default)), /Retry/);
});

test('daily trends omit the partial day and incomplete series without changing totals', () => {
  const rows = Array.from({ length: 7 }, (_, i) => ({
    date: `2026-12-${14 + i}`, visitors: i, page_views: i === 2 ? null : i, installs: 0,
  }));
  const reach = loadReach({ data: { ...fixture, rows, updated_at: '2026-12-20T14:30:00+00:00' } });
  const html = renderToStaticMarkup(React.createElement(reach.default));
  assert.match(html, /Daily visitors · 2026-12-14 – 2026-12-19/);
  assert.match(html, /Daily install actions/);
  assert.equal((html.match(/<polyline/g) || []).length, 2);
  assert.doesNotMatch(html, /NaN|Infinity/);
  assert.match(html, /<dd>1,234<\/dd>/);
  assert.match(html, /<dd>345<\/dd>/);
});
