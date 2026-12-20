/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.SKILLS_TEST_URL;
const ts = require('typescript');
const visibility = {};
const source = fs.readFileSync('src/data/catalog-visibility.ts', 'utf8');
new Function('exports', ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText)(visibility);
const available = new Set(require('../src/data/studio/media.json').assets.map(asset => asset.id));
const catalog = require('../src/data/studio/edition-catalog.json').skills.filter(skill =>
  !visibility.hiddenSkillSlugs.has(skill.slug) && skill.assets.every(id => available.has(id))
);
const run = (name, fn) => test(name, { skip: !base }, fn);
const get = (path, options = {}) => fetch(new URL(path, base), { ...options, signal: AbortSignal.timeout(20000) });

run('old page URLs redirect permanently with queries intact, while media URLs remain files', async () => {
 for (const [from, to] of [
  ['/studio?output=Video&page=2', '/skills?output=Video&page=2'],
  ['/studio/comedy-3d-explainer?example=comedy-3d-explainer-05', '/skills/comedy-3d-explainer?example=comedy-3d-explainer-05'],
  ['/studio/for', '/skills/for'],
  ['/studio/for/ecommerce-founder?q=a', '/skills/for/ecommerce-founders?q=a'],
  ['/studio/library?session_id=test', '/skills/library?session_id=test'],
  ['/studio/membership', '/skills'],
  ['/skills/membership', '/skills'],
  ['/skills/membership?checkout=cancelled', '/skills?checkout=cancelled'],
  ['/skills?search=frontend', '/skills/community?search=frontend'],
  ['/skills?category=Testing', '/skills/community?category=Testing'],
 ]) {
  const response = await get(from, { redirect: 'manual', method: 'HEAD' });
  assert.equal(response.status, 308, from);
  assert.equal(new URL(response.headers.get('location'), base).pathname + new URL(response.headers.get('location'), base).search, to);
 }
 const media = JSON.parse(fs.readFileSync('src/data/studio/media.json', 'utf8')).assets;
 const image = media.flatMap(asset => asset.files).find(file => file.mime === 'image/webp');
 const response = await get(image.url, { method: 'HEAD', redirect: 'manual' });
 assert.equal(response.status, 200); assert.match(response.headers.get('content-type'), /image\/webp/);
 assert.match(response.headers.get('cache-control'), /immutable/);
 const archive = JSON.parse(fs.readFileSync('src/data/studio/downloads.json', 'utf8'))[0];
 // Only preview derivatives are public. Test the private download separately with an entitled fixture.
 assert.equal(archive.href, undefined);
 assert.match(archive.sha256, /^[a-f0-9]{64}$/);
 const zip = await get('/studio/downloads/' + archive.filename, { method: 'HEAD', redirect: 'manual' });
 assert.equal(zip.status, 404);
});

run('new catalogue retains bounded cards, search and canonical links', async () => {
 const response = await get('/skills');assert.equal(response.status, 200);
 const html = await response.text();assert.equal((html.match(/<article\b/g) || []).length, 24);
 assert.match(html, /rel="canonical" href="[^"]*\/skills"/);
 assert.doesNotMatch(html, /href="\/studio(?:\?|\/[a-z-]+(?:\?|"))/);
 const results = await get('/skills?q=AI+Evals');const search = await results.text();
 const matches = catalog.flatMap(s => s.examples.filter(e => /AI evals/i.test(e.title)).map(e => '/skills/' + s.slug + '?example=' + e.assetId));
 assert.equal((search.match(/<article\b/g) || []).length, matches.length);
 for (const href of matches) assert.ok(search.includes('href="' + href + '"'), href);
 assert.match(search, /\/skills\/comedy-3d-explainer\?example=comedy-3d-explainer-05/);
 assert.match(search, /name="robots" content="noindex, follow"/);
 const page = await get('/skills?page=2');assert.ok((await page.text()).includes('25–48 of ' + catalog.length + ' skills'));
});

run('community directory, community detail and marketplace subpages remain addressable', async () => {
 for (const [path, content] of [
  ['/skills/community', /Community skills/],
  ['/skills/firecrawl-build-interact', /firecrawl/i],
  ['/skills/comedy-3d-explainer?example=comedy-3d-explainer-05', /What are AI evals/],
  ['/skills/for/ecommerce-founders', /Skills for ecommerce founders/],
  ['/skills/library', /Your skill library/],
 ]) {
  const response = await get(path); assert.equal(response.status, 200, path);
  assert.match(await response.text(), content, path);
 }
 const sitemap = await get('/sitemap.xml'); const xml = await sitemap.text();
 assert.match(xml, /\/skills\/community</); assert.match(xml, /\/skills\/comedy-3d-explainer</);
 assert.doesNotMatch(xml, /<loc>[^<]*\/studio(?:\/|<)/);
});

run('incremental feed endpoint sends only the requested filtered batch and preview files', async () => {
 const response = await get('/api/skills/catalogue?output=Video&page=2');assert.equal(response.status, 200);
 const data = await response.json();assert.equal(data.page, 2);const videos = catalog.filter(s => s.type === 'Video');
 assert.equal(data.total, videos.length);
 assert.equal(data.items.length, Math.min(24, videos.length - 24));
 const full = new Set(require('../src/data/studio/media.json').assets.flatMap(asset => asset.files.filter(f => f.role === 'full').map(f => f.url)));
 assert.ok(data.items.every(item => !item.motion || item.motion.files.every(file => !full.has(file.url))));
 assert.ok(data.items.every(item => item.output === 'Video'));
 assert.ok(data.items.every(item => !('source' in item.asset) && item.asset.files.every(file => file.mime === 'image/webp')));
 assert.ok(data.items.every(item => !item.motion || item.motion.files.every(file => file.role !== 'full' && ['video/mp4', 'video/webm'].includes(file.mime))));
 assert.ok(!('facets' in data));
 const html = await (await get('/skills')).text();assert.doesNotMatch(html, /aria-label="Catalogue pages"/);assert.match(html, /Load more/);
});
