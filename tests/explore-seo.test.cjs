/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const origin = 'https://www.claudeai.directory';
const published = { NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: origin };

function load(file, env = published, dependencies = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync('src/' + file, 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, process: { env }, require: id => dependencies[id] || {},
    fetch: async () => ({ ok: false }),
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
