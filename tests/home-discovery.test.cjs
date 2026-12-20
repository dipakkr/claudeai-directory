/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToReadableStream } = require('react-dom/server');

const src = path.join(__dirname, '../src');
const modules = new Map();
let servers;
function load(name, dir = src) {
  if (name === 'server-only') return {};
  if (name === 'next/image') return require(name);
  if (name === 'next/navigation') return { redirect: href => { throw new Error(href); } };
  if (name === '@tanstack/react-query') return { useQuery: () => ({ data: undefined }) };
  if (name === '@/lib/api') return { API_BASE: 'https://example.test/api' };
  if (name === 'next/server') return { NextResponse: Response };
  if (['node:crypto', 'react', 'react/jsx-runtime', 'lucide-react'].includes(name)) return require(name);
  if (name.endsWith('.module.css') || name === '@/lib/analytics' || name === '@/lib/studio-commerce') return {};
  if (name === 'next/link') return ({ href, children, prefetch, 'aria-label': label }) =>
    createElement('a', { href, 'aria-label': label, 'data-prefetch': prefetch }, children);
  if (name === '@/components/ui/dialog') return { ...require('@radix-ui/react-dialog'), DialogContent: () => null };
  if (name === '@/components/directory/DirectoryShell') return { directoryLayoutEnabled: true };
  if (name === './CommunityActivity') return () => createElement('aside', null, 'Community activity');
  if (name === './ArtifactForm' || name === './HomeSponsorSlot') return () => null;
  if (name === '@/lib/api-server') return { fetchApi: async endpoint => {
    if (endpoint === '/users/home/portraits') return { members: [] };
    if (endpoint === '/plugins?limit=9') return { data: [{ id: 'example', title: 'Test plugin', description: 'Fixture' }] };
    const url = new URL(endpoint, 'https://example.test');
    assert.equal(url.pathname, '/mcp-servers');
    const skip = Number(url.searchParams.get('skip'));
    return servers && { data: servers.slice(skip, skip + Number(url.searchParams.get('limit'))) };
  } };
  const target = name.startsWith('@/') ? path.join(src, name.slice(2)) : path.join(dir, name);
  if (target.endsWith('.json')) return require(target);
  const file = [target + '.ts', target + '.tsx', path.join(target, 'index.ts')].find(f => fs.existsSync(f));
  assert.ok(file, 'Missing test module ' + name);
  if (modules.has(file)) return modules.get(file);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, URL, URLSearchParams, process: { env: {} }, require: id => load(id, path.dirname(file)) }, { filename: file });
  modules.set(file, exports);
  return exports;
}

const { homeDiscoveryPage, featuredSkillSlugs, recentSkills, featuredDesignSlugs } = load('lib/server/home-discovery');
const { GET } = load('app/api/home-discovery/route');
const { catalogOutputs } = load('data/studio/catalog');
const { listings, appListings } = load('data/website-designs');
const starters = [
  'github', 'figma', 'supabase', 'notion', 'stripe', 'slack',
  'linear', 'canva', 'vercel', 'airtable', 'sentry', 'hubspot',
];
const api = cursor => GET({ nextUrl: new URL('https://example.test/api/home-discovery?cursor=' + encodeURIComponent(cursor)) });
const server = slug => ({ slug, name: slug, description: 'A server', connection: { url: 'PRIVATE' }, author: 'PRIVATE' });

async function renderHomepage() {
  const Home = load('components/directory/DirectoryHome').default;
  const stream = await renderToReadableStream(createElement(Home));
  await stream.allReady;
  const html = (await new Response(stream).text()).replaceAll('&amp;', '&');
  const links = markup => [...markup.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
  const section = id => {
    const start = html.indexOf(`<section aria-labelledby="${id}"`);
    assert.ok(start >= 0, id);
    return html.slice(start, html.indexOf('</section>', start));
  };
  return { html, links, section };
}

test('the local homepage keeps the preview, output links and standalone resource sections', async () => {
  const { html, links, section } = await renderHomepage();
  assert.doesNotMatch(html, /More resources|Explore examples|Back to top|Community activity/);
  const preview = html.match(/<nav[^>]+aria-label="Directory examples".*?<\/nav>/s)?.[0];
  assert.ok(preview);
  assert.deepEqual(links(preview), [
    '/skills/editorial-illustration?example=editorial-illustration-01',
    '/mcp', '/connectors',
  ]);
  const [cover, servers, connectors] = preview.match(/<a\b[^>]*>.*?<\/a>/gs);
  assert.equal((preview.match(/<button\b/g) || []).length, 2);
  assert.match(cover, /aria-label="View skill, Editorial Illustration"/);
  assert.match(cover, /srcSet="[^"]+ 480w[^"]+ 960w/i);
  assert.match(cover, /fetchPriority="high"/i);
  assert.match(servers, /aria-label="Browse MCP servers"/);
  assert.match(connectors, /aria-label="Browse connectors"/);
  assert.equal((connectors.match(/<img\b/g) || []).length, 5);
  for (const service of ['github', 'figma', 'notion', 'slack']) {
    assert.ok(connectors.includes(load('data/mcp-logos.json')[service]));
  }
  assert.match(connectors, /src="\/studio\/hosts\/claude-color.svg"/);
  assert.equal(preview.replace(/<[^>]+>/g, '').trim(), 'Editorial Illustration, 1 of 10');
  assert.doesNotMatch(preview, /<video\b|<strong>|>View skill|>Launch video|>Web template|>GitHub MCP/);
  assert.match(html.replace(/<[^>]+>/g, ''), /5K\+ community members/);
  assert.doesNotMatch(preview, /isometric-workflow-scene/);
  assert.doesNotMatch(html, /Top launches|Join launch queue|Build a complete project|Load more|data-collection=/);
  for (const [, url] of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(src, '../public', url)), url);
  }
  assert.match(section('output-heading'), /Browse skills by output/);
  assert.deepEqual(links(section('output-heading')), [
    '/web-design', '/apps', '/explore?format=presentations', '/explore?format=images',
    '/explore?format=launch-videos', '/skills?q=LinkedIn', '/skills?output=Web%20apps', '/skills?q=infographic',
    '/explore?format=og-images', '/explore?format=backgrounds', '/skills?q=document', '/skills?output=3D%20Models',
  ]);
  assert.deepEqual(links(section('home-designs')), ['/web-design-systems', ...featuredDesignSlugs.map(s => '/web-design-systems/' + s)]);
  assert.deepEqual(links(section('home-servers')), ['/mcp', ...starters.slice(1, 9).map(s => '/mcp/' + s)]);
  const guides = load('data/connector-guides').liveGuides().slice(0, 3);
  assert.equal(guides.length, 3);
  assert.deepEqual(links(section('home-connectors')), ['/connectors', ...guides.map(g => '/connectors/' + g.slug)]);
  assert.ok(links(html).includes('/skills'));
  for (const guide of guides) {
    assert.ok(section('home-connectors').includes(guide.prompts.find(p => p.basis === 'tested').prompt));
  }
  for (const server of load('data/home-selections').featuredServers) {
    assert.ok(section('home-servers').includes(server.iconUrl));
    assert.ok(section('home-servers').includes(server.description));
  }
  assert.equal(html.match(/<h2 id="home-servers"/g).length, 1);
  assert.equal(html.match(/<h2 id="home-connectors"/g).length, 1);
  assert.ok(html.lastIndexOf('data-skill-category=') < html.indexOf(section('home-designs')));
  const sequence = ['output-heading', 'home-servers', 'home-plugins', 'home-connectors', 'launch-video-skills'];
  for (const [i, id] of sequence.slice(1).entries()) assert.ok(html.indexOf(section(sequence[i])) < html.indexOf(section(id)));
  assert.deepEqual(links(section('home-plugins')), ['/plugins', '/plugins/example']);
  assert.ok(html.indexOf(section('home-servers')) < html.indexOf(section('thumbnail-skills')));
  assert.ok(html.indexOf(section('thumbnail-skills')) < html.indexOf(section('website-skills')));
  assert.ok(html.indexOf(section('website-skills')) < html.indexOf(section('presentation-decks')));
  assert.ok(html.indexOf(section('home-servers')) < html.indexOf(section('home-connectors')));
});

function catalogItems(href) {
  const { queryCatalog } = load('data/studio/catalog-query');
  const url = new URL(href, 'https://example.test');
  assert.equal(url.pathname, '/skills');
  const params = Object.fromEntries([...url.searchParams.keys()].map(key => [key, url.searchParams.getAll(key)]));
  const { pages } = queryCatalog(catalogOutputs, params);
  return Array.from({ length: pages }, (_, i) =>
    queryCatalog(catalogOutputs, { ...params, page: String(i + 1) }).items).flat();
}

test('homepage shelves are curated, bounded and link back to their full public catalogues', async () => {
  const { html, section, links } = await renderHomepage();
  const { homeSkillGroups, homeSkillCount, HOME_ROW_LIMIT } = load('data/home-skills');
  const catalog = catalogItems('/skills');
  const seen = new Set();
  assert.equal(homeSkillCount, catalog.length);
  assert.equal(HOME_ROW_LIMIT, 8);
  assert.equal(homeSkillGroups.length, new Set(homeSkillGroups.map(group => group.id)).size);
  assert.ok(homeSkillGroups.length > 10);
  for (const group of homeSkillGroups) {
    const markup = section(group.id);
    const targets = links(markup);
    const allowed = new Set(catalogItems(group.href).map(item => item.skillSlug));
    const skills = group.items.filter(item => !item.template);
    const newest = [...allowed].filter(slug => !seen.has(slug)).slice(0, skills.length);
    assert.deepEqual(Array.from(skills, item => item.slug), newest, group.id);
    assert.equal(group.total, allowed.size, group.id);
    assert.ok(group.items.length > 0 && group.items.length <= HOME_ROW_LIMIT);
    assert.ok(targets.includes(group.href));
    for (const item of group.items) {
      assert.ok(targets.includes(item.href), item.href);
      if (item.template) {
        assert.equal(group.id, 'website-skills');
        assert.ok(load('data/web-templates').findTemplate(item.href.split('/').pop()));
        assert.match(markup, /SKILL.md/);
      } else {
        assert.ok(allowed.has(item.slug), group.id + ' ' + item.href);
        assert.ok(!seen.has(item.slug), 'duplicate card ' + item.href);
        seen.add(item.slug);
      }
    }
  }
  assert.ok(seen.size < catalog.length, 'homepage should feature a subset, not the entire catalogue');
  assert.ok(html.replace(/<[^>]*>/g, '').includes(catalog.length + ' skills by category'));
  const items = id => homeSkillGroups.find(group => group.id === id).items;
  const slugs = id => Array.from(items(id), item => item.slug).filter(Boolean);
  assert.equal(items('launch-video-skills').length, 8);
  assert.ok(catalogItems(homeSkillGroups.find(group => group.id === 'launch-video-skills').href).some(item => item.skillSlug === 'launch-video'));
  assert.equal(items('thumbnail-skills').length, 8);
  for (const slug of ['experiment-thumbnails', 'automation-tutorial-thumbnails', 'studio-interview-thumbnails']) {
    assert.ok(slugs('thumbnail-skills').includes(slug), slug);
  }
  const thumbnails = new Set(catalogItems('/skills?tag=YouTube+thumbnails').map(item => item.skillSlug));
  for (const slug of ['video-thumbnail-studio', 'story-reveal-thumbnails', 'product-contrast-thumbnails',
    'interview-editorial-thumbnails', 'bold-conversation-thumbnails', 'ai-tech-story-thumbnails']) {
    assert.ok(thumbnails.has(slug), slug);
  }
  assert.equal(items('presentation-decks').length, 8);
  assert.equal(items('website-skills').length, 8);
  assert.equal(slugs('website-skills').length, 1);
  assert.ok(links(section('website-skills')).includes('/web-design'));
  for (const slug of ['research-project-site', 'launch-hero', 'editorial-storefront']) {
    assert.ok(catalogItems('/skills?output=Websites').some(item => item.skillSlug === slug));
  }
  const youtube = slugs('youtube-skills');
  assert.match(section('youtube-skills'), /Skills tagged YouTube/);
  for (const slug of youtube) {
    assert.ok(catalogItems('/skills?tag=YouTube').some(item => item.skillSlug === slug));
  }
  assert.doesNotMatch(html, /design system skills/i);
});

test('jump targets and lightweight marketplace posters work without paging or JavaScript', async () => {
  const { homeSkillGroups } = load('data/home-skills');
  const { html, links, section } = await renderHomepage();
  const index = html.match(/<nav[^>]*aria-label="Homepage sections".*?<\/nav>/s)[0];
  const ids = [...homeSkillGroups.map(group => group.id), 'home-designs', 'home-servers', 'home-connectors'];
  assert.deepEqual(links(index).sort(), [...ids.map(id => '#' + id), '/prompts'].sort());
  assert.match(index, /<details><summary>/);
  const families = load('data/studio/catalog-page').skillFormats;
  for (const group of homeSkillGroups) {
    const family = families.find(format => format.value === group.format)?.label ?? 'Across formats';
    const list = index.match(new RegExp('<ul aria-label="' + family + '">(.*?)</ul>', 's'))?.[1];
    assert.ok(list?.includes('href="#' + group.id + '"'), group.title);
    const label = list.match(new RegExp('href="#' + group.id + '">(.*?)</a>', 's'))[1].replace(/<[^>]+>/g, '');
    assert.equal(label, group.title + ' ' + group.items.length + (group.items.length === 1 ? ' preview' : ' previews') + ' on this page');
  }
  for (const id of ids) assert.ok(section(id).includes('id="' + id + '"'));
  const groups = homeSkillGroups.map(group => section(group.id)).join('');
  const items = homeSkillGroups.flatMap(group => group.items);
  assert.doesNotMatch(groups, /<video|<source|<button|tabindex="[1-9]/i);
  const posters = [...groups.matchAll(/<img\b[^>]*src="[^"]+\.webp"[^>]*>/g)];
  assert.equal(posters.length, items.length);
  for (const [image] of posters) {
    assert.match(image, /loading="lazy"/);
    assert.match(image, /decoding="async"/);
    assert.match(image, /width="\d+" height="\d+"/);
  }
  const skills = items.filter(item => !item.template);
  assert.ok(skills.every(item => item.asset.files.every(file => file.mime === 'image/webp')));
  assert.ok(skills.filter(item => item.motion).length >= 8);
  assert.ok(skills.filter(item => item.motion).every(item =>
    item.motion.files.every(file => file.role !== 'full')));
  for (const group of homeSkillGroups) {
    assert.ok((section(group.id).match(/data-prefetch="false"/g) || []).length >= 2 * group.items.length);
  }
});

test('the first server-rendered page and all continuations cover every remaining public item once', async () => {
  servers = [...Array.from({ length: 203 }, (_, i) => server('server-' + i)), ...starters.map(server), server('slack')];
  const first = await homeDiscoveryPage();
  assert.deepEqual(Array.from(first.groups, group => group.kind), ['mcp', 'skills']);
  assert.deepEqual(Array.from(first.groups[0].items, item => item.slug), starters);
  assert.match(first.groups[0].items[0].description, /pull request/);
  for (const item of first.groups[0].items) {
    assert.equal(item.href, '/mcp/' + item.slug);
    assert.ok(item.description !== 'A server' && item.description.length <= 50);
    assert.ok(item.iconUrl && fs.existsSync(path.join(src, '../public', item.iconUrl)));
  }
  assert.equal(first.groups[1].items.length, 4);
  assert.equal(new Set(first.groups[1].items.map(item => item.format)).size, 4);
  const groups = [...first.groups];
  let cursor = first.nextCursor;
  const seen = new Set();
  while (cursor !== null) {
    assert.ok(!seen.has(cursor));
    seen.add(cursor);
    const response = await api(cursor);
    assert.equal(response.status, 200);
    const page = await response.json();
    assert.ok(page.groups.length && page.groups.length <= 2);
    groups.push(...page.groups);
    cursor = page.nextCursor;
  }
  assert.equal(new Set(groups.map(g => g.id)).size, groups.length);
  assert.doesNotMatch(JSON.stringify(groups), /PRIVATE|sourceSha256|runId|"role":"full"/);
  const items = kind => groups.filter(g => g.kind === kind).flatMap(g => g.items);
  function check(kind, expected) {
    const actual = items(kind);
    assert.equal(actual.length, expected.size);
    assert.deepEqual(new Set(actual.map(item => item.slug)), expected);
  }
  check('mcp', new Set(servers.map(s => s.slug)));
  assert.ok(groups.slice(1).filter(group => group.kind === 'mcp').every(group => group.items.length <= 6));
  const excluded = new Set([...featuredSkillSlugs, ...recentSkills.map(item => item.skillSlug)]);
  assert.equal(recentSkills.length, 3);
  assert.equal(excluded.size, featuredSkillSlugs.length + 3);
  check('skills', new Set(catalogOutputs.map(item => item.skillSlug).filter(slug => !excluded.has(slug))));
  check('designs', new Set([...listings, ...appListings].map(item => item.slug).filter(slug => !featuredDesignSlugs.includes(slug))));
  for (const skill of items('skills')) {
    assert.ok(skill.asset.files.length && skill.asset.files.every(file => file.mime === 'image/webp'));
    assert.ok(skill.href.startsWith('/skills/' + skill.slug));
  }
  for (const design of items('designs')) {
    assert.equal(design.href, (design.kind === 'app' ? '/apps/' : '/web-design-systems/') + design.slug);
    assert.ok(fs.existsSync(path.join(src, '../public', design.image)));
  }
});

test('cursors survive reordering and text changes but reject changed membership and invalid positions', async () => {
  servers = starters.map(server);
  const first = await homeDiscoveryPage();
  servers.reverse()[0].description = 'Changed';
  assert.equal((await homeDiscoveryPage()).nextCursor, first.nextCursor);
  for (const bad of ['', 'random', first.nextCursor.replace(/:2$/, ':1'), first.nextCursor + '999']) {
    assert.equal((await api(bad)).status, 409);
  }
  servers.push(server('new'));
  assert.equal((await api(first.nextCursor)).status, 409);
});

test('an MCP outage allows a bundled feed, and an interrupted live page can be retried', async () => {
  servers = starters.map(server);
  const live = await homeDiscoveryPage();
  servers = null;
  assert.equal((await api(live.nextCursor)).status, 503);
  const offline = await homeDiscoveryPage();
  assert.deepEqual(Array.from(offline.groups, row => row.kind), ['skills', 'designs']);
  servers = starters.map(server);
  assert.equal((await api(live.nextCursor)).status, 200);
  const more = await homeDiscoveryPage(offline.nextCursor);
  assert.ok(more.groups.every(group => group.kind !== 'mcp'));
});


test('homepage paid badges distinguish paid packages from previews and templates', async () => {
  const Card = load('app/studio/MarketplaceSkillCard').default;
  const { homeSkillGroups } = load('data/home-skills');
  const item = homeSkillGroups[0].items.find(item => !item.template);
  const render = async props => {
    const stream = await renderToReadableStream(createElement(Card, { item, paidBadge: true, ...props }));
    await stream.allReady;
    return new Response(stream).text();
  };
  assert.match(await render({ price: '$9' }), /Paid skill · \$9/);
  assert.match(await render({ price: 'Paid skill' }), /Paid skill/);
  assert.doesNotMatch(await render({ price: 'Preview' }), /Paid skill/);
  assert.match(await render({ price: 'Free' }), /Free/);
  assert.doesNotMatch(await render({ price: 'Free' }), /Paid skill/);
  const template = homeSkillGroups.find(group => group.id === 'website-skills').items.find(item => item.template);
  assert.doesNotMatch(await render({ item: template, price: '$9' }), /Paid skill/);
});


test('the skill carousel serves real posters, direct example links and only small video previews', async () => {
  const slides = load('components/directory/HomeHero').featuredSkillSlides();
  assert.equal(slides.length, 10);
  assert.equal(new Set(slides.map(s => s.slug)).size, 10);
  assert.equal(slides.filter(s => s.video).length, 3);
  const { mediaAsset } = load('data/studio/catalog');
  for (const slide of slides) {
    const output = catalogOutputs.find(o => o.href === slide.href);
    assert.equal(output.skillSlug, slide.slug);
    assert.ok(mediaAsset(output.assetId).files.some(file => file.url === slide.image));
    assert.ok(fs.existsSync(path.join(src, '../public', slide.image)));
    if (slide.video) {
      assert.ok(mediaAsset(output.motionId).files.some(file => file.url === slide.video && file.role !== 'full'));
      assert.ok(fs.existsSync(path.join(src, '../public', slide.video)));
    }
  }
  const { html } = await renderHomepage();
  assert.match(html, /aria-roledescription="carousel"/);
  for (const label of ['Previous skill', 'Next skill']) assert.ok(html.includes('aria-label="' + label + '"'));
});

test('additional server and connector cards are distinct, with local artwork and shared detail routes', async () => {
  const { featuredServers, additionalServers, additionalConnectors } = load('data/home-selections');
  const resources = [...featuredServers, ...additionalServers, ...additionalConnectors];
  assert.equal(new Set(resources.map(row => row.slug)).size, 22);
  const { html } = await renderHomepage();
  for (const row of resources) {
    assert.equal(row.href, '/mcp/' + row.slug);
    assert.ok(fs.existsSync(path.join(src, '../public', row.iconUrl)));
  }
  for (const group of ['servers','connectors']) assert.ok(html.includes('aria-controls="extra-' + group + '"'));
  // The test API has only one plugin, so no empty expansion control.
  assert.ok(!html.includes('aria-controls="extra-plugins"'));
});

test('Claude Explore retains its library, submission dialog and six X posts alongside credited artifact cards', async () => {
  const Explore = load('app/explore/page').default;
  const page = await Explore({ searchParams: Promise.resolve({}) });
  const stream = await renderToReadableStream(page);
  await stream.allReady;
  const html = await new Response(stream).text();
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
  assert.ok(links.includes('/explore/library'));
  assert.match(html, /<button[^>]*aria-haspopup="dialog".*?Submit an artifact/s);
  // The banner also links to selected cards. Count each collection separately.
  const featured = html.match(/<div[^>]*aria-label="Featured work".*?<\/div>/s)?.[0];
  assert.ok(featured);
  const collectionLinks = [...html.replace(featured, '').matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
  const cards = collectionLinks.filter(url => url.startsWith('https://claude.ai/artifact/'));
  assert.equal(cards.length, 15);
  assert.equal(new Set(cards).size, 15);
  assert.deepEqual([cards[0], cards[3], cards[14]], [
    'https://claude.ai/artifact/7d2vF74H3Hu16kgBFdMyhG',
    'https://claude.ai/artifact/9KALhm328samky5h1d7ux7',
    'https://claude.ai/artifact/BRAHnSCoAC2sS2oPL8JzrB',
  ]);
  assert.match(html, /Noise Lab.*?Tammy Taabassum.*?Garden Planner.*?Josefina.*?Team Zine.*?Sean Strong.*?Show all.*?Win Jar.*?hareem/s);
  assert.equal((html.match(/Open on Claude in a new tab/g) || []).length, 15);
  for (const sheet of ['creative', 'personal', 'team', 'team-more']) {
    assert.ok(fs.existsSync(path.join(src, '../public/explore/previews/', sheet + '.webp')));
  }
  assert.deepEqual(collectionLinks.filter(link => link.startsWith('https://x.com/')), [
    'https://x.com/trq212/status/2080710971228918066',
    'https://x.com/trq212/status/2061907337154367865',
    'https://x.com/trq212/status/2033949937936085378',
    'https://x.com/trq212/status/2017350486756888917',
    'https://x.com/ClaudeDevs/status/2097369738968195513',
    'https://x.com/ClaudeDevs/status/2074208949205881033',
  ]);
  assert.equal((html.match(/<article>/g) || []).length, 6);
  assert.equal((html.match(/<time /g) || []).length, 6);
  assert.equal((html.match(/Read on X in a new tab/g) || []).length, 6);
  assert.equal((html.match(/src="\/authors\/trq212.jpg"/g) || []).length, 4);
  assert.equal((html.match(/src="\/studio\/hosts\/claude-color.svg"/g) || []).length, 2);
  assert.match(html, /<h1>Claude <em>Explore\.<\/em><\/h1>/);
  assert.match(html, /BreadcrumbList/);
  assert.match(html, /CollectionPage/);
  assert.deepEqual([...featured.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]), [
    'https://claude.ai/artifact/FcCuRn2WfASyx1AkWKwETr',
    'https://claude.ai/artifact/QTNptEkt2RJK7qngF45bcp',
    'https://x.com/ClaudeDevs/status/2074208949205881033',
  ]);
  assert.match(featured, /Kudos Garden by Kevin Ngo.*?xMinYMid slice.*?team\.webp/s);
  assert.match(featured, /Fogline.*?Martin Amps.*?personal\.webp/s);
  assert.match(featured, /Getting started with loops.*?pbs\.twimg\.com/i);
  assert.doesNotMatch(html, /All artifacts|feed\/tweets/);
  await assert.rejects(Explore({ searchParams: Promise.resolve({format:'images', access:'saved'}) }),
    { message: '/explore/library?format=images&access=saved' });
});
