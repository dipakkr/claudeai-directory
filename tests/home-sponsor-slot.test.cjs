/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { mock, test } = require('node:test');
const vm = require('node:vm');
const { createElement } = require('react');
const { Provider: TooltipProvider } = require('@radix-ui/react-tooltip');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

function load(fileName, imports = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, 'utf8'), {
    fileName, compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, URL, require: name => name.endsWith('.module.css') ? {} : imports[name] ?? require(name) });
  return exports;
}

const sponsors = load('src/lib/sponsors.ts');
const { AudienceCounts } = load('src/components/directory/SponsorAudience.tsx', {
  '@/lib/api': {},
});
const openAdvertiseDialog = mock.fn();
const logo = load('src/components/advertise/SponsorLogo.tsx');
const link = load('src/components/directory/HomeSponsorLink.tsx', {
  '@/lib/sponsor-rotation': load('src/lib/sponsor-rotation.ts', { './sponsors': sponsors }),
  '@/components/advertise/SponsorLogo': logo,
  '@/lib/advertise': { openAdvertiseDialog },
  '@/hooks/useSponsorTracking': {
    useSponsorView: () => ({}),
    useSponsorTracking: (id, position, device, view, placement) => ({
      'data-tracking': [id, position, typeof device === 'function' ? 'desktop' : device].join('/'),
      'data-placement': placement,
    }),
  },
});
const active = { campaign_id: 'active', position: 4, product: 'Sample', website: 'https://sample.example/', tagline: 'Build a dashboard.' };
const excluded = [
  { ...active, campaign_id: 'pipedream-mcp' },
  { ...active, website: 'https://www.tooljunction.io/' },
  { ...active, website: 'https://tools.tooljunction.io/' },
  { ...active, product: 'ToolJunction' },
  { ...active, website: 'javascript:void(0)' },
  { ...active, position: 10 },
  { ...active, ends_at: '2000-01-01T00:00:00Z' },
];

async function render(data, guide = false) {
  const { SponsorPlacement } = load('src/components/directory/HomeSponsorSlot.tsx', {
    '@/lib/api-server': { fetchApi: async path => {
      assert.equal(path, '/sponsors/placements');
      return data;
    } },
    '@/lib/sponsors': sponsors,
    './HomeSponsorLink': link,
    './SponsorAudience': () => 'sponsor-audience',
  });
  return renderToStaticMarkup(createElement(TooltipProvider, null, await SponsorPlacement({ guide })));
}

function checkPlacement(html, count, guide = false) {
  assert.equal(html.includes('sponsor-audience'), !guide);
  assert.equal(html.includes('data-compact="true"'), guide && count <= 1);
  assert.doesNotMatch(html, /data-moving|<marquee\b|<details\b/);
  assert.equal(html.match(/<ul\b/g)?.length ?? 0, guide && !count ? 0 : 1);
  assert.equal(html.match(/<li\b/g)?.length ?? 0, guide ? count : 10);
  const expected = guide ? ['Sponsored', count ? 'Advertise with us' : 'Sponsor a spot'] : ['Advertise with us'];
  if (!guide) {
    assert.doesNotMatch(html, />Directory sponsors<\/h2>/);
    assert.equal(html.includes('Claude Directory is supported by these incredible partners and sponsors.'), count > 0);
    assert.equal(html.includes('>Sponsor spots</h2>'), count === 0);
    const slots = [...html.matchAll(/<li\b[^>]*>(.*?)<\/li>/gs)];
    assert.equal(slots.filter(([, item]) => item.includes('data-tracking')).length, count);
    slots.forEach(([, item], i) => {
      if (i < count) {
        assert.match(item, /^<a [^>]*data-tracking=[^>]*>.*<\/a>/s);
        assert.doesNotMatch(item, /lucide-arrow-up-right/);
      } else expected.push('Advertise here, sponsor spot ' + (i + 1));
    });
  }
  const buttons = [...html.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)];
  const bookingButtons = buttons.filter(([, attributes]) => !attributes.includes('aria-label="Description for '));
  assert.deepEqual(bookingButtons.map(([, attributes, body]) => {
    assert.match(attributes, /aria-haspopup="dialog"/);
    return body.replace(/<[^>]*>/g, '').trim();
  }), expected);
}

test('homepage booking buttons open the shared dialog without a separate booking mode', () => {
  const button = link.SponsorButton({ className: 'action', children: 'Sponsor a spot' });
  button.props.onClick({ type: 'click' });
  assert.equal(openAdvertiseDialog.mock.callCount(), 1);
  assert.equal(openAdvertiseDialog.mock.calls[0].arguments.length, 0);
});

test('one bordered, responsive panel contains a stationary grid with wrapping taglines', () => {
  const css = fs.readFileSync('src/components/directory/home-sponsor-slot.module.css', 'utf8');
  assert.match(css, /\.panel\s*\{[^}]*border:\s*1px solid var\(--cad-line\)/);
  assert.match(css, /\.panel\s*\{[^}]*background:\s*var\(--cad-surface\)/);
  assert.match(css, /@container sponsors [^{]*\{\s*\.panel\[data-compact\]/);
  assert.match(css, /\.links\s*\{[^}]*display:\s*grid/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.visitorDot \{ animation: beat/);
  const gridStyles = css.replace(/\.visitorDot(?:::after)?\s*\{[^}]*\}/g, '');
  assert.doesNotMatch(gridStyles, /animation(?:-name)?:|text-overflow:\s*ellipsis|white-space:\s*nowrap/);
});

test('guide panels show eligible sponsors and never fill empty space with catalog examples', async () => {
  const live = await render({ items: [...excluded, active] }, true);
  checkPlacement(live, 1, true);
  assert.doesNotMatch(live, /data-placement/);
  assert.match(live, /data-tracking="active\/4\/desktop"/);
  const empty = await render({ items: excluded }, true);
  checkPlacement(empty, 0, true);
  assert.doesNotMatch(empty, /Local preview example|\/mcp\/|data-tracking/);
});

test('a full wall preserves all ten positions and leaves the floating ad off until scrolling', async () => {
  const items = Array.from({ length: 10 }, (_, position) => ({
    ...active, position, campaign_id: 'slot-' + position,
  }));
  const html = await render({ items: [...items, active] });
  checkPlacement(html, 10);
  assert.equal(html.match(/data-placement="wall"/g)?.length, 10);
  assert.equal(html.match(/data-tracking/g).length, 10);
  assert.doesNotMatch(html, /Your brand here|Dismiss sponsor|Local preview example/);
});

test('all distinct eligible sponsors keep their placement and campaign attribution', async () => {
  const others = [5, 6, 7].map(position => ({
    ...active, position, campaign_id: 'other-' + position, product: 'Other ' + position,
  }));
  const html = await render({ items: [...excluded, active, active, ...others] });
  assert.deepEqual([...html.matchAll(/data-tracking="([^"]+)"/g)].map(match => match[1]),
    ['active/4/desktop', 'other-5/5/desktop', 'other-6/6/desktop', 'other-7/7/desktop']);
  assert.equal(html.match(/rel="sponsored noopener noreferrer"/g).length, 4);
  checkPlacement(html, 4);
  assert.doesNotMatch(html, /Introduce your product/);
  assert.ok(html.includes(active.website));
  assert.doesNotMatch(html, /Sample listings|mailto:/);
});

test('missing or invalid client artwork leaves just the sponsor copy, with no invented mark', async () => {
  for (const guide of [true, false]) {
    for (const logo_url of [undefined, null, '', '  ', 'invalid', 'javascript:alert(1)', 'http://cdn.example/logo.png', 'https://user:pass@cdn.example/icon']) {
      const html = await render({ items: [{ ...active, logo_url }] }, guide);
      assert.match(html, /<strong>Sample(?: |<\/strong>)/);
      assert.doesNotMatch(html, /<img\b|>S<|favicon/i);
    }
  }
});

test('the wall and guide use the exact supplied image, with no filter or initial', async () => {
  const src = 'https://assets.example/brand/logo.svg?v=2';
  for (const guide of [true, false]) {
    const html = await render({ items: [{ ...active, logo_url: ' ' + src + ' ' }] }, guide);
    assert.ok(html.includes('src="' + src + '"'));
    assert.equal(html.match(/<img\b/g)?.length, 1);
    assert.doesNotMatch(html, />S<|favicon/i);
  }
  const css = fs.readFileSync('src/components/directory/home-sponsor-slot.module.css', 'utf8');
  assert.doesNotMatch(css, /grayscale\(|brightness\(|contrast\(/);
});

test('the verified Focus AI icon fills only its own empty homepage logo field', async () => {
  const campaign = { ...active, campaign_id: 'spr_b4585e06441d4772ab65', website: 'https://focusai.co.uk', logo_url: '' };
  const placement = async (overrides = {}, guide = false) => render({ items: [{ ...campaign, ...overrides }] }, guide);
  const mark = '/brands/focus-ai.png';
  assert.ok(fs.existsSync('public' + mark));
  const html = await placement();
  assert.ok(html.includes('src="' + mark + '"'));
  assert.ok(html.includes('href="' + campaign.website + '"'));
  const updated = await placement({ logo_url: 'https://assets.example/new.png' });
  assert.ok(updated.includes('src="https://assets.example/new.png"'));
  assert.ok(!updated.includes(mark));
  for (const overrides of [{ campaign_id: 'other' }, { website: 'https://another.example' }, { logo_url: 'invalid' }]) {
    assert.doesNotMatch(await placement(overrides), /<img\b/);
  }
  assert.doesNotMatch(await placement({}, true), /<img\b/);
});

test('the floating placement renders the campaign details and prioritizes supplied artwork', () => {
  const campaign = { ...active, campaign_id: 'spr_b4585e06441d4772ab65', website: 'https://focusai.co.uk' };
  const floating = overrides => renderToStaticMarkup(createElement(link.default, {
    campaign: { ...campaign, ...overrides }, placement: 'floating',
  }));
  const html = floating({ logo_url: ' ' });
  assert.match(html, /data-placement="floating"/);
  assert.match(html, /src="\/brands\/focus-ai\.png"/);
  assert.ok(html.includes('href="' + campaign.website + '"'));
  assert.ok(html.includes('data-tracking="' + campaign.campaign_id + '/4/desktop"'));
  assert.ok(html.includes('<strong>' + campaign.product + '</strong>'));
  assert.ok(html.includes('<span>' + campaign.tagline + '</span>'));
  const changed = floating({ logo_url: 'https://assets.example/updated.png', tagline: 'Updated campaign details' });
  assert.match(changed, /src="https:\/\/assets\.example\/updated\.png"/);
  assert.match(changed, /<span>Updated campaign details<\/span>/);
  assert.doesNotMatch(changed, /\/brands\/focus-ai/);
  for (const other of [{ campaign_id: 'different' }, { website: 'https://other.example' }, { logo_url: 'invalid' }]) {
    assert.doesNotMatch(floating(other), /<img\b/);
  }
});

test('broken client artwork collapses both before and after hydration', () => {
  const image = logo.default({ src: 'https://assets.example/missing.png' });
  const broken = { complete: true, naturalWidth: 0 };
  image.props.ref(broken);
  assert.equal(broken.hidden, true);
  const pending = { complete: false, naturalWidth: 0 };
  image.props.ref(pending);
  assert.equal(pending.hidden, undefined);
  image.props.onError({ currentTarget: pending });
  assert.equal(pending.hidden, true);
});

test('the sponsor wall reserves supplied descriptions for interaction', async () => {
  const html = await render({ items: [active] });
  assert.ok(!html.includes(active.tagline));
  assert.match(html, /aria-label="Description for Sample"/);
});

test('one live campaign appears first and leaves nine open spots without changing tracking', async () => {
  for (const tagline of ['', '  \t  ']) {
    const html = await render({ items: [{ ...active, tagline }] });
    checkPlacement(html, 1);
    assert.match(html, /<li><a [^>]*data-tracking="active\/4\/desktop"/);
    assert.equal(html.match(/data-tracking/g).length, 1);
    assert.ok(html.includes(active.website));
    assert.doesNotMatch(html, /Local preview example|Sample listings|\/mcp\//);
  }
});

test('unavailable, empty and retired inventory each allow opening the sponsorship dialog', async () => {
  for (const response of [null, { items: [] }, { items: excluded }]) {
    const html = await render(response);
    assert.doesNotMatch(html, /<a\b/);
    checkPlacement(html, 0);
    assert.equal(html.match(/Advertise here/g).length, 10);
    assert.doesNotMatch(html, /data-tracking|ToolJunction|mailto:|Sample listings|\/mcp\//);
  }
});

test('live campaigns appear before vacancies in booking order, ignoring duplicate slots', async () => {
  const html = await render({ items: [
    { ...active, position: 9, campaign_id: 'last' }, active,
    { ...active, campaign_id: 'duplicate' },
  ] });
  checkPlacement(html, 2);
  assert.deepEqual([...html.matchAll(/data-tracking="([^"]+)"/g)].map(match => match[1]),
    ['active/4/desktop', 'last/9/desktop']);
  assert.doesNotMatch(html, /duplicate/);
});

const now = Date.parse('2026-12-18T00:01:00Z');
const pulse = { generated_at: '2026-12-17T23:59:35Z', stats: { visitors_24h: 751, live_now: 2 } };
function audience(props = {}) {
  return renderToStaticMarkup(AudienceCounts({ now, pulse, ...props }));
}

test('one rolling visitor count survives UTC midnight without a second live counter', () => {
  const html = audience();
  assert.match(html, /href="\/stats"/);
  assert.match(html, /aria-hidden="true"><\/span><strong>751/);
  assert.match(html, /751<\/strong> online today/);
  assert.match(html, /last 24 hours/);
  assert.doesNotMatch(html, /data-live|online now|visitors today/);
  assert.match(audience({ pulse: { ...pulse, stats: { visitors_24h: 1350 } } }), /1,350<\/strong>/);
});

test('a measured zero is different from missing, invalid or expired visitor data', () => {
  assert.match(audience({ pulse: { ...pulse, stats: { visitors_24h: 0 } } }), /0<\/strong> online today/);
  for (const visitors_24h of [null, undefined, -1, 1.5, NaN, '751']) {
    assert.equal(audience({ pulse: { ...pulse, stats: { visitors_24h, live_now: 2 } } }), '');
  }
  assert.equal(audience({ pulse: undefined }), '');
  assert.equal(audience({ pulse: { ...pulse, generated_at: 'invalid' } }), '');
  assert.equal(audience({ now: now + 16 * 60_000 }), '');
});

test('all new weekly advertising packages use the same $49 rate', () => {
  const prices = load('src/lib/advertise.ts', { '@/data/sideAdPlacements': { sideAdCollections: [] } });
  assert.equal(prices.SPONSOR_WEEKLY_PRICE, 49);
  assert.deepEqual(Array.from(prices.SPONSOR_PACKAGES, plan => [plan.weeks, plan.total]),
    [[1, 49], [2, 98], [3, 147], [4, 196]]);
});
