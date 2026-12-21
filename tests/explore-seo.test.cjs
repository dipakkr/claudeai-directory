/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const origin = 'https://www.claudeai.directory';
const published = { NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: origin };

function load(file, env = published, dependencies = {}, fetch = async () => ({ ok: false })) {
  const { outputText } = ts.transpileModule(fs.readFileSync('src/' + file, 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, URL, process: { env }, require: id => dependencies[id] || {},
    fetch,
  });
  return exports;
}

const seo = load('lib/seo.ts');
const params = values => ({ searchParams: Promise.resolve(values) });
function explore(env) {
  return load('app/explore/page.tsx', env, {
    './metadata': load('app/explore/metadata.ts', env, { '@/lib/seo': seo }),
    './public-artifacts': load('app/explore/public-artifacts.ts'),
    './curated-posts': load('app/explore/curated-posts.ts'),
  });
}

test('only the clean public Explore landing page overrides the section indexing restriction', async () => {
  for (const [env, query, expected] of [
    [published, {}, true],
    [{ ...published, NEXT_PUBLIC_SITE_URL: 'https://claudeai.directory' }, {}, true],
    [{ ...published, NODE_ENV: 'development' }, {}, false],
    [{ ...published, NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' }, {}, false],
    [published, { format: 'images' }, false],
    [published, { q: 'project' }, false],
  ]) {
    const meta = await explore(env).generateMetadata(params(query));
    assert.equal(meta.robots.index, expected);
    assert.equal(meta.robots.googleBot.index, expected);
    assert.equal(meta.alternates.canonical, '/explore');
    assert.equal(meta.openGraph.url, '/explore');
    assert.equal(meta.twitter.title, meta.openGraph.title);
  }
  const parent = load('app/explore/layout.tsx').metadata;
  assert.equal(parent.robots.index, false);
  assert.equal(parent.robots.googleBot.index, false);
});

test('static sitemap covers public destinations once and excludes Explore children and preview-only sections', async () => {
  const sitemap = load('app/sitemap.ts', published, {
    '@/data/resource-guides': { reviewedAgents: [] },
    '@/lib/home-community': { publicLaunches: () => [] },
    '@/data/connector-guides': { liveGuides: () => [] },
    '@/data/claude-for/topics': { topics: [] },
    '@/data/studio/catalog': { evaluatedSkills: [] },
    '@/data/studio/packs': { skillPacks: [] },
  }).default;
  const paths = Array.from(await sitemap(), entry => new URL(entry.url).pathname);
  assert.deepEqual(paths.filter(path => path.startsWith('/explore')), ['/explore']);
  for (const path of ['/about','/launches/submit','/skills','/launches','/mcp','/plugins','/members','/connectors','/feed','/stats']) {
    assert.equal(paths.filter(item => item === path).length, 1, path);
  }
  assert.ok(!paths.includes('/web-design') && !paths.includes('/web-design-systems'));
});

test('launch filters, unfinished submissions and member searches stay out of search results', async () => {
  for (const [page, query] of [['launches', { week: 'previous' }], ['launches/submit', { finish: 'draft' }], ['members', { search: 'example' }]]) {
    const { generateMetadata } = load('app/' + page + '/page.tsx', published, { '@/lib/seo': seo });
    assert.notEqual((await generateMetadata(params({}))).robots?.index, false);
    assert.equal((await generateMetadata(params(query))).robots.index, false);
  }
});

test('sitemap pages through existing public threads without repeats or short posts', async () => {
  const offsets = [];
  const sitemap = load('app/sitemap.ts', published, {
    '@/data/resource-guides': { reviewedAgents: [] },
    '@/lib/home-community': { publicLaunches: () => [] },
    '@/data/connector-guides': { liveGuides: () => [] },
    '@/data/claude-for/topics': { topics: [] },
    '@/data/studio/catalog': { evaluatedSkills: [] },
    '@/data/studio/packs': { skillPacks: [] },
    '@/lib/feed': { isIndexable: post => post.replies > 0 },
  }, async url => {
    if (!url.includes('/community/threads')) return { ok: false };
    const skip = Number(new URL(url).searchParams.get('skip'));
    offsets.push(skip);
    const first = Array.from({ length: 50 }, (_, i) => ({ _id: 'p' + i, replies: 1 }));
    return { ok: true, json: async () => skip === 0 ? first : [
      first[49], { id: 'short', replies: 0 }, { _id: 'older', replies: 1 },
    ] };
  }).default;
  const posts = Array.from(await sitemap(), item => item.url).filter(url => url.includes('/feed/'));
  assert.deepEqual(offsets, [0, 50]);
  assert.equal(posts.length, 51);
  assert.ok(posts.includes(origin + '/feed/older'));
  assert.ok(!posts.includes(origin + '/feed/short'));
});

test('IndexNow observes dated public launches and excludes queued drafts', async () => {
  const rows = [
    { _id: 'future', title: 'Future', app_url: 'https://future.test', author_id: 'a', status: 'queued' },
    { _id: 'pending', title: 'Pending', app_url: 'https://pending.test', author_id: 'a', status: 'pending_badge' },
    { _id: 'published', title: 'Public', app_url: 'https://published.test', author_id: 'a', status: 'listed',
      listed_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-05T08:00:00' },
  ];
  const sitemap = load('app/sitemap.ts', published, {
    '@/data/resource-guides': { reviewedAgents: [] },
    '@/lib/home-community': load('lib/home-community.ts'),
    '@/lib/blog': load('lib/blog.ts'),
    '@/data/connector-guides': { liveGuides: () => [] },
    '@/data/claude-for/topics': { topics: [] },
    '@/data/studio/catalog': { evaluatedSkills: [] },
    '@/data/studio/packs': { skillPacks: [] },
  }, async url => ({ ok: url.includes('/showcase?'), json: async () => rows })).default;
  const launches = Array.from(await sitemap()).filter(entry => entry.url.includes('/launches/') && !entry.url.endsWith('/submit'));
  assert.equal(launches.length, 1);
  assert.equal(launches[0].url, origin + '/launches/published');
  assert.equal(launches[0].lastModified, '2026-12-05T08:00:00.000Z');
  assert.match(fs.readFileSync('public/indexnow.txt', 'utf8'), /^[a-zA-Z0-9-]{8,128}$/);
});
