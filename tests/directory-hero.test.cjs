/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(fileName, imports = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, 'utf8'), {
    fileName, compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, URL, require: name => name.endsWith('.module.css') ? {} : imports[name] ?? require(name) });
  return exports;
}

const spotlight = load('src/components/directory/HeroSpotlight.tsx');
const pick = { title: 'First pick', href: '/skills/first', image: '/first.webp' };
const other = { title: 'Second pick', href: '/skills/second', image: '/second.webp' };
const sponsor = { title: 'Partner app', href: 'https://partner.example/', image: '/sponsors/partner.webp' };
const directoryHero = load('src/components/directory/DirectoryHero.tsx', {
  './HeroSpotlight': spotlight,
  '@/data/hero-sponsors': { heroSponsors: { skills: sponsor } },
  '@/data/studio/runtime': load('src/data/studio/runtime.ts'),
});
const render = slides => renderToStaticMarkup(createElement(spotlight.default, { label: 'Skills', slides }));

test('an empty spotlight renders nothing', () => {
  assert.equal(render([]), '');
});

test('a single editorial pick keeps its ordinary links without carousel controls', () => {
  const html = render([pick]);
  assert.equal(html.match(/href="\/skills\/first"/g)?.length, 2);
  assert.doesNotMatch(html, /sponsored|target="_blank"|<button\b/i);
});

test('only the current cover is rendered for multiple editorial picks', () => {
  const html = render([pick, other]);
  assert.match(html, /<img\b[^>]*src="\/first\.webp"/);
  assert.doesNotMatch(html, /second\.webp/);
  assert.equal(html.match(/<button\b/g)?.length, 2);
});

test('a configured sponsor leads only its own section, with both links disclosed and protected', () => {
  const Hero = directoryHero.default;
  const section = name => renderToStaticMarkup(createElement(Hero, { section: name, label: name, slides: [pick] }));
  const html = section('skills');
  assert.match(html, /<img\b[^>]*src="\/sponsors\/partner\.webp"/);
  assert.match(html, />Sponsored</);
  assert.doesNotMatch(html, /first\.webp/);
  const links = html.match(/<a\b[^>]*>.*?<\/a>/gs);
  assert.equal(links.length, 2);
  assert.ok(links.some(link => link.includes('Sponsored') && link.includes(sponsor.title)));
  for (const link of links) {
    assert.ok(link.includes(`href="${sponsor.href}"`));
    assert.match(link, /target="_blank"/);
    const rel = link.match(/rel="([^"]+)"/)[1].split(/\s+/);
    for (const token of ['sponsored', 'noopener', 'noreferrer']) assert.ok(rel.includes(token));
  }
  assert.doesNotMatch(section('mcp'), /partner\.example|sponsored/i);
});

test('Skills shows three compatible tools alongside the three packaged banner previews', () => {
  const catalog = load('src/data/studio/catalog.ts', {
    '../catalog-visibility': load('src/data/catalog-visibility.ts'),
    './media.json': require('../src/data/studio/media.json'),
    './edition-catalog.json': require('../src/data/studio/edition-catalog.json'),
    './catalog-order.json': require('../src/data/studio/catalog-order.json'),
    './media-types': load('src/data/studio/media-types.ts'),
  });
  const banner = load('src/components/directory/CollectionBanner.tsx');
  const renderSkills = downloads => {
    const hero = load('src/app/studio/SkillsHero.tsx', {
      '@/components/home/SkillOfferDialog': ({ manual }) => manual ? createElement('button', null, 'Claim free skills') : null,
      '@/components/directory/CollectionBanner': banner,
      '@/components/directory/DirectoryHero': directoryHero,
      '@/data/studio/catalog': catalog,
      '@/data/studio/downloads.json': downloads,
    }).default;
    const element = hero();
    assert.equal(element.type, banner.default);
    return element;
  };
  const downloads = require('../src/data/studio/downloads.json');
  const element = renderSkills(downloads);
  const html = renderToStaticMarkup(element);
  assert.match(html, /Skills for <em>Claude[.]<\/em>/);
  const tools = html.match(/<ul[^>]+aria-label="Works with"[^>]*>.*?<\/ul>/s)?.[0];
  assert.ok(tools);
  const labels = [...tools.matchAll(/<img\b[^>]*>([^<]+)<\/li>/g)].map(match => match[1]);
  assert.deepEqual(labels, ['Claude Code', 'Codex', 'Cursor']);
  assert.equal((html.replace(tools, '').match(/<img /g) ?? []).length, 3);
  assert.match(html, /<button>Claim free skills<\/button>/);
  assert.match(html, /Browse real examples/);
  assert.doesNotMatch(html, /carousel|free through|Sign in to download/i);
  const owners = new Set();
  for (const image of element.props.previews) {
    const asset = catalog.mediaAssets.find(a => a.files.some(f => f.url === image.src && f.width === image.width && f.height === image.height));
    assert.ok(asset);
    assert.ok(catalog.catalogOutputs.some(item => item.assetId === asset.id));
    assert.ok(downloads.some(file => 'cad-' + file.slug === asset.skill && file.bytes > 0));
    owners.add(asset.skill);
  }
  assert.equal(owners.size, 3);
  assert.equal(renderSkills([]).props.previews.length, 0);
});

test('the compatible tools list renders with or without compact styling', () => {
  const Tools = load('src/components/directory/CompatibleTools.tsx').default;
  for (const compact of [true, false]) {
    const tools = renderToStaticMarkup(createElement(Tools, { compact }));
    assert.match(tools, /Works with your AI tools/);
    for (const label of ['Claude Code', 'Cursor', 'Codex', 'Gemini']) assert.ok(tools.includes(label));
    assert.doesNotMatch(tools, /ChatGPT|<a\b|<button\b/);
  }
});

test('feed classifications require a linked launch or both a launch tag and a directory launch URL', () => {
  const { isLaunchPost } = load('src/lib/feed.ts', { '@/lib/seo': {} });
  const link = 'https://www.claudeai.directory/launches/sample-app';
  assert.equal(isLaunchPost({ launch_id: 'sample-app' }), true);
  assert.equal(isLaunchPost({ tags: ['launch'], link_url: link }), true);
  assert.equal(isLaunchPost({ tags: [], link_url: link }), false);
  assert.equal(isLaunchPost({ title: 'We just launched!', body: link }), false);
  for (const link_url of [undefined, 'invalid', link + '/edit', link.replace('sample-app', 'submit'),
    link.replace('claudeai.directory', 'other.example')]) {
    assert.equal(isLaunchPost({ tags: ['launch'], link_url }), false);
  }
});

test('offer deadline and badges only appear for released skills with a current public offer', () => {
  const product = { slug: 'sample', amount: 900 };
  const config = { products: [product] };
  const prices = load('src/app/studio/useSkillPrices.ts', {
    '@/lib/api': {}, '@/lib/studio-commerce': { money: () => '$9' },
    '@/data/studio/downloads.json': [{ slug:'sample' }],
    '@tanstack/react-query': { useQuery: () => ({ data:config }) },
  });
  const offer = () => prices.activeSkillOffer(config);
  assert.equal(offer(), null);
  product.free_until = new Date(Date.now() + 60000).toISOString();
  assert.equal(offer().all, true);
  assert.equal(offer().end, Date.parse(product.free_until));
  assert.equal(prices.activeSkillOffer({ products: [{ ...product, slug: 'other' }] }), null);
  product.free_until = '2099-01-01T00:00:00Z';
  assert.match(prices.offerDeadline(offer().end), /December 31, 2098 at 11:59 PM UTC/);
  assert.equal(prices.skillPriceLabel('sample', config), 'Free');
  assert.equal(prices.skillPriceLabel('other', config), 'Preview');
  product.free_until = '2000-01-01T00:00:00Z';
  assert.equal(prices.skillPriceLabel('sample', config), '$9');
  assert.equal(offer(), null);
});
