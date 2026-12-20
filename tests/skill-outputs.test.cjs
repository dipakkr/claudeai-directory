/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const editions = require('../src/data/studio/edition-catalog.json');
const manifest = require('../src/data/studio/media.json');
const packs = require('../src/data/studio/packs.json');
const { skills, outputs } = editions;
const { assets } = manifest;
const byAsset = new Map(assets.map(asset => [asset.id, asset]));
const byOutput = new Map(outputs.map(card => [card.id, card]));
const publicDir = fs.realpathSync(path.join(__dirname, '../public'));
const digest = data => createHash('sha256').update(data).digest('hex');

function textFields(item, keys, label) {
  for (const key of keys) assert.ok(typeof item[key] === 'string' && item[key].trim(), label + ' missing ' + key);
}

function localFile(url, extension) {
  assert.match(url, /^\/[a-zA-Z0-9/-]+\.[a-z0-9]+$/);
  assert.equal(path.extname(url), '.' + extension, url);
  const filename = fs.realpathSync(path.join(publicDir, url));
  assert.ok(filename.startsWith(publicDir + path.sep), url);
  const data = fs.readFileSync(filename);
  assert.ok(data.length, url);
  switch (extension) {
    case 'webp': assert.match(data.toString('ascii', 0, 12), /^RIFF....WEBP$/s, url); break;
    case 'gif': assert.equal(data.toString('ascii', 0, 4), 'GIF8', url); break;
    case 'mp4': assert.equal(data.toString('ascii', 4, 8), 'ftyp', url); break;
    case 'webm': assert.equal(data.readUInt32BE(0), 0x1a45dfa3, url); break;
    case 'pdf': assert.equal(data.toString('ascii', 0, 5), '%PDF-', url); break;
    case 'html': assert.match(data.toString('utf8', 0, 40), /^<!doctype html>/i, url); break;
    case 'pptx':
    case '3mf':
      assert.equal(data.readUInt32LE(0), 0x04034b50, url);
      assert.ok(data.includes(extension === 'pptx' ? 'ppt/presentation.xml' : '3D/3dmodel.model'), url);
      break;
    case 'json': assert.ok(Object.keys(JSON.parse(data)).length, url); break;
    case 'stl':
      assert.ok(data.length > 84, url);
      assert.equal(data.length, 84 + 50 * data.readUInt32LE(80), url);
      break;
    default: assert.fail('Unsupported preview format ' + url);
  }
  return data;
}

test('every published media variant matches its declared format, size and SHA-256', () => {
  assert.ok(assets.length);
  assert.equal(byAsset.size, assets.length, 'Duplicate media ID');
  for (const asset of assets) {
    textFields(asset, ['id', 'skill', 'alt', 'runId'], asset.id);
    assert.match(asset.sourceSha256, /^[0-9a-f]{64}$/, asset.id);
    assert.ok(asset.width > 0 && asset.height > 0, asset.id);
    assert.ok(['image', 'video'].includes(asset.kind), asset.id);
    assert.ok(asset.files.some(f => f.mime === 'image/webp'), asset.id + ' has no poster');
    assert.equal(asset.files.some(f => f.mime === 'video/mp4' && f.role !== 'full'), asset.kind === 'video', asset.id);
    for (const file of asset.files) {
      assert.ok(file.url.startsWith('/studio/media/'), file.url);
      assert.ok(['image/webp', 'video/mp4', 'video/webm', 'image/gif'].includes(file.mime), file.url);
      if (file.mime === 'image/webp') assert.ok(file.width > 0 && file.height > 0, file.url);
      else assert.ok(asset.kind === 'video' && file.duration > 0, file.url);
      const data = localFile(file.url, file.mime.split('/')[1]);
      assert.equal(data.length, file.bytes, file.url);
      assert.equal(digest(data), file.sha256, file.url);
    }
  }
});

test('all raw skills, examples, and output cards resolve to their own detail and media', () => {
  // The storefront filters missing media. Start from raw data so a broken edition cannot disappear silently.
  assert.ok(skills.length);
  assert.equal(new Set(skills.map(s => s.slug)).size, skills.length, 'Duplicate slug');
  assert.equal(new Set(skills.map(s => s.package)).size, skills.length, 'Duplicate package');
  assert.equal(byOutput.size, outputs.length, 'Duplicate card ID');
  assert.equal(new Set(outputs.map(o => o.assetId)).size, outputs.length, 'Duplicate card cover');
  const seen = new Set();
  const linked = new Set();
  for (const skill of skills) {
    const { slug, examples } = skill;
    const route = '/skills/' + slug;
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(!packs.some(pack => pack.slug === slug), route + ' opens a pack');
    assert.ok(!fs.existsSync(path.join(__dirname, '../src/app/skills', slug, 'page.tsx')), route + ' is reserved');
    assert.ok(['Images', 'Web', 'Slides', 'Video', '3D Models'].includes(skill.type), slug);
    assert.equal(typeof skill.original, 'boolean', slug);
    textFields(skill, ['package', 'name', 'description', 'output', 'prompt', 'dependencies', 'costs', 'limits', 'reviewedAt'], slug);
    if (skill.original) {
      textFields(skill, ['usage', 'sourceLabel'], slug);
      assert.equal(skill.package, 'cad-' + slug, slug);
    }
    for (const key of ['checks', 'deliverables', 'boundaries', 'steps']) {
      assert.ok(skill[key]?.length && skill[key].every(value => value.trim()), slug + ' missing ' + key);
    }
    function owned(id, kind) {
      const asset = byAsset.get(id);
      assert.equal(asset?.skill, skill.package, slug + ' has missing or unrelated media ' + id);
      assert.equal(asset.kind, kind, id);
      seen.add(id);
      return asset;
    }
    assert.ok(skill.assets.length, slug);
    for (const id of skill.assets) owned(id, 'image');
    if (skill.motion) owned(skill.motion, 'video');
    assert.ok(Array.isArray(examples), slug);
    const cards = outputs.filter(card => card.skillSlug === slug);
    // Editions without named examples still have one primary output on the base detail route.
    assert.equal(cards.length, examples.length || 1, slug);
    for (const card of cards) {
      const example = examples.find(e => e.assetId === card.assetId);
      if (examples.length) {
        assert.ok(example, card.id);
        textFields(example, ['title', 'brief', 'usage'], card.id);
        if (example.invocation) assert.ok(example.invocation.includes(skill.package), card.id);
        assert.equal(card.name, example.title, card.id);
      }
      assert.equal(card.assetId, example?.assetId ?? skill.assets[0], card.id);
      assert.equal(card.id, example?.assetId ?? slug, card.href);
      assert.ok(skill.assets.includes(card.assetId), card.id);
      assert.equal(card.motionId, example ? example.motionId : skill.motion || undefined, card.id);
      assert.equal(card.output, skill.type, card.id);
      assert.equal(card.skill, skill.name, card.id);
      assert.equal(card.href, route + (example ? '?example=' + card.assetId : ''), card.id);
      if (card.motionId || skill.type === 'Video') {
        const video = owned(card.motionId, 'video');
        if (skill.type === 'Video') assert.ok(video.files.some(f => f.mime === 'video/mp4' && f.role === 'full'), card.id);
      }
      linked.add(card.id);
    }
    if (skill.motion) assert.ok(cards.some(card => card.motionId === skill.motion), slug);
  }
  assert.equal(linked.size, outputs.length, 'Orphaned output card');
  assert.equal(seen.size, assets.length, 'Orphaned media');
});

test('downloads belong to the selected skill and include its advertised deck or 3D files', () => {
  for (const skill of skills) {
    const prefix = '/downloads/studio-examples/' + skill.slug + '/';
    function download(url, extension) {
      const data = localFile(url, extension);
      assert.equal(path.posix.dirname(url), prefix + digest(data).slice(0, 16), url);
    }
    for (const doc of skill.documents) {
      assert.ok(doc.pages > 0 && doc.label.trim(), doc.href);
      download(doc.href, ['long', 'page'].includes(doc.format) ? 'pdf' : doc.format);
    }
    for (const example of skill.examples) {
      for (const key of ['gifHref', 'emailGifHref']) if (key in example) download(example[key], 'gif');
    }
    const cards = outputs.filter(card => card.skillSlug === skill.slug);
    const covers = items => items.map(item => item.assetId).sort();
    if (skill.type === 'Slides') assert.deepEqual(covers(skill.slideDecks), covers(cards), skill.slug);
    for (const deck of skill.slideDecks ?? []) {
      assert.equal(cards.find(o => o.assetId === deck.assetId)?.name, deck.title, deck.assetId);
      assert.ok(deck.slides.includes(deck.assetId) && deck.slides.every(id => skill.assets.includes(id)), deck.assetId);
      for (const format of skill.original ? ['html', 'pptx'] : ['html']) {
        const doc = skill.documents.find(d => d.label === deck.title && d.format === format);
        assert.equal(doc?.pages, deck.slides.length, deck.assetId + ' ' + format);
      }
    }
    if (skill.type === '3D Models') assert.deepEqual(covers(skill.modelExamples), covers(cards), skill.slug);
    for (const model of skill.modelExamples ?? []) {
      assert.equal(cards.find(o => o.assetId === model.assetId)?.name, model.title, model.assetId);
      const folder = path.posix.dirname(model.previewHref);
      assert.equal(path.posix.dirname(folder) + '/', prefix, model.assetId);
      const files = { previewHref: 'html', stlHref: 'stl', threeMfHref: '3mf', parametersHref: 'json' };
      if ('turntableHref' in model) files.turntableHref = 'mp4';
      for (const [key, extension] of Object.entries(files)) {
        assert.equal(path.posix.dirname(model[key]), folder, model.assetId);
        localFile(model[key], extension);
      }
    }
  }
});

// Run the real Explore selection logic without a Next server.
function load(file, imports = {}) {
  const context = { exports: {}, require(id) { assert.ok(Object.hasOwn(imports, id), id); return imports[id]; } };
  const source = fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
  const compilerOptions = { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true };
  vm.runInNewContext(ts.transpileModule(source, { fileName: file, compilerOptions: { ...compilerOptions, jsx: ts.JsxEmit.ReactJSX } }).outputText, context);
  return context.exports;
}

test('browse-only covers have real masters and two hashed landscape sizes', () => {
  const cards = require('../src/data/studio/card-covers.json');
  for (const [id, card] of Object.entries(cards)) {
    assert.equal(id, card.id);
    assert.ok(byOutput.has(id) && byAsset.has(id), id);
    assert.ok(card.alt.trim());
    assert.deepEqual(card.files.map(f => f.width), [384, 768]);
    for (const file of card.files) {
      assert.equal(file.width * 9, file.height * 16);
      const bytes = localFile(file.url, 'webp');
      assert.equal(bytes.length, file.bytes);
      assert.equal(digest(bytes), file.sha256);
      assert.ok(file.url.includes(file.sha256.slice(0, 12)));
    }
  }
});

test('local artwork tools do not ask buyers to set up image generation', () => {
  const { skillRuntime } = load('data/studio/runtime.ts');
  const runtime = slug => skillRuntime(skills.find(skill => skill.slug === slug));
  for (const slug of ['poster-localizer', 'release-change-cards', 'shot-continuity-board', 'video-thumbnail-studio', 'youtube-chapter-guide']) {
    const { tools, generation, note } = runtime(slug);
    assert.ok(tools.some(tool => tool.name === 'Node.js' && !tool.optional), slug);
    assert.ok(tools.some(tool => tool.kind === 'browser'), slug);
    assert.ok(generation.includes('Browser rendering'), slug);
    assert.doesNotMatch(note + JSON.stringify(tools), /image.generation/i);
  }
  for (const slug of ['ai-tech-story-thumbnails', 'bold-conversation-thumbnails']) {
    const { tools, generation, note } = runtime(slug);
    assert.ok(tools.some(tool => tool.kind === 'image' && tool.optional));
    assert.ok(tools.some(tool => tool.kind === 'browser' && !tool.optional));
    assert.ok(generation.includes('Browser rendering'));
    assert.ok(!generation.includes('Image generation'));
    assert.match(note, /offline/);
  }
  assert.ok(runtime('editorial-illustration').generation.includes('Image generation'));
  assert.equal(runtime('brand-mascot').hosts.join(), 'codex');
});

function exploreExamples() {
  const catalog = load('data/studio/catalog.ts', {
    './media.json': manifest, './edition-catalog.json': editions,
    './catalog-order.json': require('../src/data/studio/catalog-order.json'), './media-types': {}, '../catalog-visibility': load('data/catalog-visibility.ts'),
  });
  const { hiddenSkillSlugs, hiddenArtifactSlugs } = load('data/catalog-visibility.ts');
  assert.equal(catalog.evaluatedSkills.length, skills.filter(skill => !hiddenSkillSlugs.has(skill.slug)).length);
  assert.equal(catalog.catalogOutputs.length, outputs.filter(output => !hiddenSkillSlugs.has(output.skillSlug ?? output.id) && !hiddenArtifactSlugs.has(output.id)).length);
  const { allArtifactExamples } = load('app/explore/reviewed-artifacts.ts', {
    'server-only': {}, '@/data/studio/catalog': catalog, '@/data/studio/runtime': load('data/studio/runtime.ts'),
    './artifacts': load('app/explore/artifacts.ts'), '@/data/catalog-visibility': load('data/catalog-visibility.ts'),
  });
  return allArtifactExamples;
}

test('retired website examples stay out of Explore, including alternate workbook outputs', () => {
  const retiredSkills = new Set([
    'customer-evidence-board', 'creative-experiment-planner', 'hook-proof-lab', 'ad-production-blueprint',
  ]);
  for (const example of exploreExamples()) {
    assert.notEqual(example.slug, 'ridgeline-travel-journal');
    assert.ok(!retiredSkills.has(byOutput.get(example.slug)?.skillSlug), example.slug);
  }
});

test('Explore previews and recipe links point to the same published output', () => {
  const linked = exploreExamples().filter(e => e.skillHref || byOutput.has(e.slug));
  assert.ok(linked.length);
  for (const example of linked) {
    const card = byOutput.get(example.slug);
    assert.ok(card, example.slug);
    assert.equal(example.skillHref, card.href, example.slug);
    const posters = byAsset.get(card.assetId).files;
    assert.ok(posters.some(f => f.url === example.image), example.slug);
    if (example.thumbnail) assert.ok(posters.some(f => f.url === example.thumbnail), example.slug);
    if (example.video) assert.ok(byAsset.get(card.motionId)?.files.some(f => f.url === example.video), example.slug);
  }
});

test('the seller preview is discoverable as one launch artifact with its full film and own recipe', () => {
  const matches = exploreExamples().filter(example => example.skillHref?.split('?')[0] === '/skills/digital-product-preview-pack');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].slug, 'digital-product-preview-pack-01');
  assert.equal(matches[0].format, 'launch-videos');
  assert.ok(matches[0].downloads.some(file => file.label === 'MP4' && file.kind === 'output'));
  assert.ok(matches[0].recipe.includes('cad-digital-product-preview-pack'));
});

test('all cards use supported output categories matching their parent skill', () => {
  const categories = new Set(['Web', 'Images', '3D Models', 'Slides', 'Video']);
  const types = new Map(skills.map(s => [s.slug, s.type]));
  for (const card of outputs) {
    assert.ok(categories.has(card.output), card.id);
    assert.equal(card.output, types.get(card.skillSlug ?? card.id), card.id);
  }
});

test('gallery respects shared links and consolidates matching preview specs', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { default: Gallery } = load('app/studio/[slug]/OutputGallery.tsx', {
    react: React,
    'react/jsx-runtime': require('react/jsx-runtime'),
    'lucide-react': require('lucide-react'),
    '../media.module.css': {},
    '../MediaPreview': ({asset, large}) => React.createElement('span', { [large ? 'data-stage' : 'data-thumb']: asset.id }),
    './CopySkillText': () => null,
    './example-link': {},
    '@/data/studio/media-types': { mediaImage: asset => asset.files[0] },
  });
  const film = skills.find(item => item.slug === 'halftone-control-film');
  const single = renderToStaticMarkup(React.createElement(Gallery, {
    media: { [film.motion]: byAsset.get(film.motion) }, ids: film.assets, motionId: film.motion,
    examples: film.examples.slice(0, 1), directory: true, specs: film.resolution,
  }));
  assert.equal(single.match(/1920 × 1080/g)?.length, 1);
  assert.ok(single.includes(film.resolution));
  assert.doesNotMatch(single, /01 \/ 01/);
  assert.match(single, /About this example/);
  assert.match(single, /download=""[^>]*>MP4/);
  const { examples } = skills.find(item => item.slug === 'bold-conversation-thumbnails');
  const ids = examples.map(item => item.assetId);
  const media = Object.fromEntries(ids.map(id => [id, byAsset.get(id)]));
  for (const [initial, expected] of [[undefined, ids[0]], [ids[2], ids[2]], ['unknown', ids[0]]]) {
    const html = renderToStaticMarkup(React.createElement(Gallery, { media, ids, initial, examples, directory: true }));
    assert.deepEqual([...html.matchAll(/data-stage="([^"]+)"/g)].map(m => m[1]), [expected]);
    assert.deepEqual([...html.matchAll(/data-thumb="([^"]+)"/g)].map(m => m[1]), ids);
    assert.ok(html.indexOf('data-stage') < html.indexOf('data-thumb'));
    assert.equal(html.match(/aria-pressed="true"/g)?.length, 1);
    assert.match(html, /aria-label="Expand image"/);
  }
});
