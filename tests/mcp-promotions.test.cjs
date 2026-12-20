/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(fileName) {
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, 'utf8'), {
    fileName, compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: name => name.endsWith('.module.css') ? {} : require(name) });
  return exports;
}

const { mcpPromotions } = load('src/data/mcp-promotions.ts');
const Strip = load('src/app/mcp/McpPromotionStrip.tsx').default;
const items = Object.freeze(['notion', 'linear', 'slack'].map(slug => Object.freeze({
  key: 'mcp:' + slug, href: '/mcp/' + slug, name: slug, iconUrl: null,
})));
const booking = { slug: 'notion', task: 'Find a brief', startsAt: '2026-12-01T00:00:00Z', endsAt: '2026-12-08T00:00:00Z' };
const now = Date.parse(booking.startsAt);
const render = props => renderToStaticMarkup(createElement(Strip, props));

test('no promotion appears without an active booking', () => {
  assert.equal(render(mcpPromotions(items)), '');
});

test('the moving strip keeps one link per server without playback or navigation buttons', () => {
  const html = render(mcpPromotions(items, items.map(item => ({...booking, slug: item.name})), now));
  assert.equal(html.match(/<a\b/g).length, items.length);
  assert.match(html, /id="promoted-servers"/);
  assert.doesNotMatch(html, /<button\b|aria-controls/);
});

test('active promotions use catalog URLs in booking order and never mix in sample listings', () => {
  const result = mcpPromotions(items, [
    { ...booking, slug: 'missing' }, { ...booking, slug: 'slack' }, booking, booking,
    { ...booking, slug: 'linear', task: ' ' },
  ], now);
  assert.deepEqual(Array.from(result.servers, p => p.href), ['/mcp/slack', '/mcp/notion']);
  const html = render(result);
  assert.match(html, />Sponsored<\/span>/);
  assert.equal(html.match(/rel="sponsored"/g).length, 2);
  assert.doesNotMatch(html, /Sample listings|linear/);
});

test('missing listings and invalid, future or expired bookings cannot show', () => {
  assert.equal(render(mcpPromotions([], [booking], now)), '');
  assert.equal(render(mcpPromotions(items, [booking], now - 1)), '');
  assert.equal(render(mcpPromotions(items, [booking], Date.parse(booking.endsAt))), '');
  assert.equal(render(mcpPromotions(items, [{ ...booking, endsAt: 'invalid' }], now)), '');
});
