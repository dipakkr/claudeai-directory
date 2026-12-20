/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Read the published collection data without a running site or network requests.
const src = path.resolve(__dirname, '../src');
function load(name) {
  const file = path.join(src, 'data/claude-for', name + '.ts');
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports }, { filename: file });
  return exports;
}

const { topics } = load('topics');
const { collections } = load('collections');

function secondsFromClock(clock) {
  assert.match(clock, /^(?:\d+:)?[0-5]?\d:[0-5]\d$/);
  return clock.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

function checkReferences(links, context) {
  assert.ok(links.length, 'Missing sources for ' + context);
  const seen = new Set();
  for (const { label, href } of links) {
    assert.match(label, /\S/, context);
    const url = new URL(href);
    assert.equal(url.protocol, 'https:', href);
    assert.ok(!url.username && !url.password && url.pathname !== '/', href);
    assert.ok(!seen.has(url.href), 'Duplicate source in ' + context + ': ' + href);
    seen.add(url.href);
  }
}

test('only reviewed guides have pages, distinct metadata and previews', () => {
  const slugs = Array.from(topics, t => t.slug).sort();
  assert.deepEqual(slugs, ['marketing', 'sales', 'seo']);
  assert.deepEqual(Object.keys(collections).sort(), slugs);
  assert.equal(new Set(topics.map(t => t.description)).size, slugs.length);
  for (const { slug, title, description } of topics) {
    const guide = collections[slug];
    assert.ok(guide.title.startsWith(title) && guide.title.length <= 60);
    assert.ok(description.trim() && description.length <= 160);
    assert.ok(fs.existsSync(path.join(src, 'app/(claude-for)/claude-for-' + slug + '/page.tsx')));
    assert.ok(fs.existsSync(path.join(src, '../public/claude-for/' + slug + '.svg')));
    const image = fs.readFileSync(path.join(src, '../public/og/claude-for-' + slug + '.png'));
    assert.equal(image.readUInt32BE(16), 1200);
    assert.equal(image.readUInt32BE(20), 630);
  }
});

test('the retired prompt pack has no download route or links from the guides', () => {
  assert.equal(fs.existsSync(path.join(src, 'app/downloads/claude-for/[topic]/route.ts')), false);
  const page = fs.readFileSync(path.join(src, 'app/(claude-for)/GuidePage.tsx'), 'utf8');
  assert.doesNotMatch(page, /\/downloads\/claude-for\//);
});

for (const { slug, title } of topics) {
  const { heading, chapters, video, resources } = collections[slug];

  test(title + ' gives each question practical steps and supporting sources', () => {
    assert.match(heading, /\S/);
    assert.ok(chapters.length);
    assert.equal(new Set(chapters.map(c => c.question)).size, chapters.length);
    for (const { question, answer, steps, sources } of chapters) {
      assert.match(question, /\S\?$/);
      assert.match(answer, /\S/, question);
      assert.ok(steps.length && steps.every(step => step.trim()), question);
      checkReferences(sources, question);
    }
  });

  test(title + ' has ordered video jumps and accurate timestamp links', () => {
    assert.match(video.id, /^[\w-]{11}$/);
    assert.match(video.title, /\S/);
    assert.match(video.description, /\S/);
    const duration = secondsFromClock(video.duration);
    assert.ok(video.moments.length);
    let previous = -1;
    for (const { seconds, label } of video.moments) {
      assert.match(label, /\S/);
      assert.ok(Number.isInteger(seconds) && seconds > previous && seconds < duration, label);
      previous = seconds;
    }
    for (const { href, label } of chapters.flatMap(c => c.sources)) {
      const url = new URL(href);
      if (url.hostname !== 'www.youtube.com') continue;
      assert.equal(url.pathname, '/watch', href);
      const id = url.searchParams.get('v');
      assert.match(id, /^[\w-]{11}$/, href);
      const timestamp = url.searchParams.get('t');
      const clock = label.match(/(?:\d+:)?\d+:\d{2}$/);
      if (timestamp === null && !clock) continue;
      assert.match(timestamp, /^\d+s?$/, href);
      const seconds = Number.parseInt(timestamp, 10);
      if (id === video.id) assert.ok(seconds < duration, href);
      if (clock) assert.equal(seconds, secondsFromClock(clock[0]), label);
    }
  });

  test(title + ' credits each resource and links to its original platform', () => {
    checkReferences(resources, title);
    const platforms = {
      GitHub: /^https:\/\/github\.com\/[^/]+\/[^/]+/,
      LinkedIn: /^https:\/\/www\.linkedin\.com\/posts\/.+/,
      Reddit: /^https:\/\/www\.reddit\.com\/r\/[^/]+\/comments\/.+/,
    };
    for (const { author, note, platform, href, metric } of resources) {
      assert.match(author, /\S/, href);
      assert.match(note, /\S/, href);
      if (platform !== 'Article') assert.match(href, platforms[platform], href);
      if (metric !== undefined) assert.match(metric, /\d.*\s\S+/, href);
    }
  });
}

test('published topic pages keep the video and resources without rendering hidden chapter content', () => {
  const { createElement, Fragment } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const file = path.join(src, 'app/(claude-for)/GuidePage.tsx');
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const imports = {
    '@/data/claude-for/topics': { topics },
    '@/data/claude-for/collections': { collections },
    '@/components/directory/ResourceFrame': Fragment,
    './GuideVideoLink': ({ children, seconds = 0 }) => createElement('a', { 'data-start': seconds }, children),
    '@/components/seo/JsonLd': { BreadcrumbSchema: () => null, JsonLd: ({ data }) => createElement('script', null, JSON.stringify(data)) },
    './guide.module.css': {},
  };
  const exports = {};
  vm.runInNewContext(outputText, { exports, process: { env: {} }, require: name => imports[name] ?? require(name) });
  for (const { slug } of topics) {
    const html = renderToStaticMarkup(createElement(exports.default, { slug }));
    assert.doesNotMatch(html, /<details|chapters|articleSection|Read the guide/i);
    assert.doesNotMatch(html, /Guide sponsorship|Sponsored/);
    assert.match(html, /Play video/);
    assert.match(html, /data-start="0"/);
    for (const { seconds } of collections[slug].video.moments) assert.ok(html.includes('data-start="' + seconds + '"'));
    assert.match(html, /href="#guide"/);
    assert.match(html, /id="guide"[^>]*aria-labelledby="demo-title"/);
    assert.match(html, /href="#resources"/);
    assert.match(html, /id="resources"/);
    assert.ok(html.includes(collections[slug].video.id));
    for (const resource of collections[slug].resources) assert.ok(html.includes(resource.href));
  }
});
