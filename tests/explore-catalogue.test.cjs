/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const src = path.join(__dirname, '../src');
const modules = new Map();
let fixtureResponse = () => null;
function load(name, dir = src) {
  if (name === 'node:crypto') return require(name);
  if (name === 'server-only') return {};
  if (name === '@/lib/api-server') return { fetchApi: async route => fixtureResponse(route) };
  if (name === 'react') return { cache: fn => fn };
  if (name === 'next/server') return { NextResponse: Response };
  const target = name.startsWith('@/') ? path.join(src, name.slice(2)) : path.join(dir, name);
  if (target.endsWith('.json')) return require(target);
  const file = target.endsWith('.ts') ? target : target + '.ts';
  if (modules.has(file)) return modules.get(file);
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, { exports, URLSearchParams, require: id => load(id, path.dirname(file)) });
  modules.set(file, exports);
  return exports;
}
const { hiddenSkillSlugs, hiddenArtifactSlugs } = load('data/catalog-visibility');
const { catalogOutputs, evaluatedSkills } = load('data/studio/catalog');
const { allArtifactExamples } = load('app/explore/reviewed-artifacts');
const { parseFilters, queryExamples, exampleHref, PAGE_SIZE } = load('app/explore/catalog-query');
const { examplePage } = load('app/explore/catalog-page');
const raw = require('../src/data/studio/edition-catalog.json');

test('editorial holds exclude requested skills and examples while retaining originals and Product Chapters', () => {
  assert.equal(hiddenSkillSlugs.size, 8);
  assert.equal(hiddenArtifactSlugs.size, 2);
  for (const slug of hiddenSkillSlugs) {
    assert.ok(raw.skills.some(skill => skill.slug === slug), slug + ' source retained');
    assert.ok(!evaluatedSkills.some(skill => skill.slug === slug));
    assert.ok(!catalogOutputs.some(output => output.skillSlug === slug));
    assert.ok(!allArtifactExamples.some(example => example.skillHref?.split('?')[0] === '/skills/' + slug));
  }
  for (const slug of hiddenArtifactSlugs) assert.ok(!allArtifactExamples.some(example => example.slug === slug));
  const { artifactExamples } = load('app/explore/artifacts');
  for (const slug of hiddenArtifactSlugs) assert.ok(artifactExamples.some(example => example.slug === slug));
  assert.equal(evaluatedSkills.length, raw.skills.length - hiddenSkillSlugs.size);
  assert.ok(evaluatedSkills.some(skill => skill.slug === 'product-chapter-film' && skill.name === 'Motion · Product Chapters'));
  assert.equal(catalogOutputs.filter(output => output.skillSlug === 'product-chapter-film').length, raw.outputs.filter(output => output.skillSlug === 'product-chapter-film').length);
});

test('incremental batches match cumulative server rendering without missing or duplicate artifacts', async () => {
  const first = await examplePage({});
  assert.equal(first.items.length, PAGE_SIZE);
  assert.ok(first.pages > 2);
  const slugs = [];
  for (let page = 1; page <= first.pages; page++) {
    const result = await examplePage({page: String(page)});
    assert.equal(result.page, page);
    assert.ok(result.items.length <= PAGE_SIZE);
    slugs.push(...result.items.map(item => item.slug));
    const cumulative = await examplePage({page: String(page)}, true);
    assert.deepEqual(Array.from(cumulative.items, item => item.slug), slugs);
  }
  assert.equal(slugs.length, first.total);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal((await examplePage({page: '999999999999999999999999'})).page, first.pages);
});

test('continuations preserve combined filters, prefix search, ordering, list descriptions and saved mode', () => {
  const examples = Array.from({length: 61}, (_, index) => ({
    slug: 'sample-' + index, title: `Café ${String(60-index).padStart(2, '0')}`,
    description: 'A source-linked report', format: index % 3 ? 'images' : 'presentations',
    tools: ['Claude'], recipe: 'Adapt', downloads: index % 2 ? [{kind: 'source'}] : [],
  }));
  const filters = parseFilters({ q:'caf', format:'images', access:'source', sort:'name', view:'list', page:'2' });
  const result = queryExamples(examples, filters);
  assert.ok(result.total > 0);
  assert.ok(result.items.every(item => item.editable && item.format === 'images' && item.description));
  const titles = Array.from(result.items, item => item.title);
  assert.deepEqual(titles, [...titles].sort((a,b) => a.localeCompare(b, 'en')));
  assert.equal(exampleHref(filters, 3), '/explore?format=images&q=caf&access=source&view=list&sort=name&page=3');
  assert.equal(queryExamples(examples, parseFilters({q:'no-such-query'})).total, 0);
  assert.equal(parseFilters({page:'-1'}).page, 1);
  const saved = queryExamples(examples, parseFilters({access:'saved'}));
  assert.equal(saved.items.length, examples.length, 'local bookmarks can match artifacts after the first batch');
});

test('Explore endpoint uses the shared query and disables response caching', async () => {
  const { GET } = load('app/api/explore/catalogue/route');
  const response = await GET({nextUrl: new URL('http://localhost/api/explore/catalogue?format=images&sort=name&page=2')});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const data = await response.json();
  const expected = await examplePage({format:['images'], sort:['name'], page:['2']});
  assert.deepEqual(data.items.map(item => item.slug), Array.from(expected.items, item => item.slug));
});

test('Relay is excluded from skill defaults, selectors, documents, media and delivery counts', () => {
  const visible = evaluatedSkills.find(skill => skill.slug === 'product-launch-deck');
  const original = raw.skills.find(skill => skill.slug === 'product-launch-deck');
  assert.equal(original.slideDecks.length, 3);
  assert.equal(visible.slideDecks.length, 2);
  assert.equal(visible.examples.length, 2);
  assert.equal(visible.slideDecks[0].assetId, 'product-launch-deck-04');
  assert.deepEqual(Array.from(visible.slideDecks, deck => deck.assetId), ['product-launch-deck-04', 'product-launch-deck-07']);
  assert.equal(visible.documents.length, 4);
  assert.ok(visible.documents.every(document => !/relay/i.test(document.href + document.label)));
  const relay = new Set(original.slideDecks[0].slides);
  assert.ok(visible.assets.every(asset => !relay.has(asset)));
  assert.ok(visible.examples.every(example => !relay.has(example.assetId)));
  assert.doesNotMatch(JSON.stringify([visible.story, visible.deliverables, visible.checks, visible.tags]), /Relay|Three complete/i);
  const outputs = catalogOutputs.filter(output => output.skillSlug === 'product-launch-deck');
  assert.deepEqual(Array.from(outputs, output => output.id), ['product-launch-deck-04', 'product-launch-deck-07']);
  assert.ok(outputs.every(output => !output.tags.includes('Prism Relay')));
});

test('approved interactive tools reach the library, format filter and detail without altering website entries', async t => {
  const example = {
    id: 'community-sample', format: 'web-apps', title: 'Test interactive tool', author_username: 'maker',
    description: 'Example for the test library', artifact_url: 'https://claude.ai/artifact/00000000-0000-4000-8000-000000000000',
  };
  const { findArtifact } = load('app/explore/community-artifacts');
  const website = { ...example, id: 'community-site', format: 'websites', artifact_url: 'https://example.org/' };
  fixtureResponse = route => route === '/artifacts/community-sample' ? example : [example, website];
  t.after(() => { fixtureResponse = () => null; });
  const { items } = await examplePage({ format: 'web-apps' });
  assert.equal(items[0].label, 'Interactive tools & web apps');
  assert.equal(items[0].author, '@maker');
  assert.equal((await examplePage({})).items[0].slug, example.id);
  const websites = await examplePage({ format: 'websites' });
  assert.equal(websites.items[0].slug, website.id);
  assert.ok(websites.items.every(item => item.format === 'websites'));
  assert.equal((await findArtifact(example.id)).preview.href, example.artifact_url);
});

test('only exact reviewed IDs return local Claude credits, without reading arbitrary URLs', () => {
  const { findPublicArtifact } = load('app/explore/public-artifacts');
  const url = 'https://claude.ai/artifact/7d2vF74H3Hu16kgBFdMyhG';
  assert.equal(findPublicArtifact(url + '/').creator, 'Tammy Taabassum');
  for (const link of [url.toLowerCase(), url + '?private=1', url.replace('claude.ai', 'other.example.com'), 'https://claude.ai/artifact/unknown']) {
    assert.equal(findPublicArtifact(link), undefined);
  }
});

test('Images starts with the last curated images across pagination and keeps name sorting', async () => {
  const all = (await examplePage({page:'999'}, true)).items.filter(item => item.format === 'images');
  const images = (await examplePage({format:'images',page:'999'}, true)).items;
  assert.ok(images.length > PAGE_SIZE);
  assert.deepEqual(Array.from(images, item => item.slug), Array.from(all, item => item.slug).reverse());
  const sorted = (await examplePage({format:'images',sort:'name',page:'999'}, true)).items;
  const names = Array.from(sorted, item => item.title);
  assert.deepEqual(names, [...names].sort((a,b) => a.localeCompare(b,'en')));
});
