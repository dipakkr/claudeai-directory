/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

class Tuesday extends Date {
  static now() { return Date.parse('2026-12-15T13:00:00Z'); }
}

function load(fileName, imports = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, 'utf8'), {
    fileName, compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, Date: Tuesday, require: name => imports[name] ?? require(name) });
  return exports;
}

const weeks = load('src/lib/launch-weeks.ts');
const app = { id: 'a/b c', title: 'Notes', description: 'Take notes', upvotes: 47 };
const summary = { next_launch_at: '2026-12-16T00:00:00Z', queued: 1 };

async function render(projects, week, schedule = summary) {
  const responses = { '/showcase?limit=0': projects, '/showcase/weekly/summary': schedule };
  const { LaunchPanel, LaunchQueueCard } = load('src/components/directory/HomeLaunches.tsx', {
    'server-only': {},
    './home-launches.module.css': {},
    'next/link': ({ href, children }) => createElement('a', { href }, children),
    './LaunchCountdown': ({ next }) => createElement('span', { 'data-countdown': next }),
    '@/components/launches/LaunchRank': load('src/components/launches/LaunchRank.tsx', { './launch-rank.module.css': {} }),
    '@/components/launches/LaunchListRow': { LaunchLogo: () => null },
    '@/lib/launch-weeks': weeks,
    '@/lib/api-server': { fetchApi: async path => responses[path] },
    '@/lib/server/launch-catalogue': { topLaunches: apps => ({ apps, week }) },
  });
  const html = renderToStaticMarkup(await LaunchPanel()).replaceAll('&amp;', '&');
  assert.ok(html.includes('href="/launches#leaderboard"'));
  assert.match(html, /Top launches/);
  assert.match(html, /href="\/launches\/submit"/);
  return { html, text: html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), LaunchQueueCard };
}

test('the submission countdown shares the date without a link back to the same page', async () => {
  const { LaunchQueueCard } = await render([app], 'current');
  const html = renderToStaticMarkup(createElement(LaunchQueueCard, { schedule: summary, now: Tuesday.now() }));
  assert.match(html, /Wed, Dec 16 · 00:00 UTC/);
  assert.match(html, /1 app in queue/);
  assert.doesNotMatch(html, /Join launch queue|href=/);
});

test('the submission countdown hides empty queue counts and keeps positive counts', async () => {
  const { LaunchQueueCard } = await render([app], 'current');
  const countdown = queued => renderToStaticMarkup(createElement(LaunchQueueCard, {
    schedule: { ...summary, queued }, now: Tuesday.now(),
  }));
  assert.equal(countdown(0), countdown(null));
  assert.doesNotMatch(countdown(0), /in queue/);
  assert.match(countdown(0), /Wed, Dec 16 · 00:00 UTC/);
  assert.match(countdown(2), /2 apps in queue/);
});

test('current app links to its details and keeps its board rank and zero weekly votes', async () => {
  const { html, text } = await render([{ ...app, boardRank: 4, weekly_upvotes: 0 }], 'current');
  assert.match(html, /href="\/launches\/a%2Fb%20c"/);
  assert.match(text, /This week .*Rank 4 Notes Take notes 0 upvotes/);
  assert.match(text, /1 app in queue/);
});

test('previous launches show the actual release week, position and total votes for legacy apps', async () => {
  const { text } = await render([{ ...app, releaseWeek: '2026-12-02' }], 'previous');
  assert.match(text, /Dec 2 – 8, 2026 .*Rank 1 Notes Take notes 47 upvotes/);
});

test('an empty board invites submissions and ignores stale queue data', async () => {
  const { html, text } = await render([], 'previous', { ...summary, next_launch_at: '2026-12-09T00:00:00Z' });
  assert.match(text, /Be the first to launch/);
  assert.doesNotMatch(text, /in queue/);
  assert.match(html, /data-countdown="2026-12-16T00:00:00\.000Z"/);
});

test('unavailable results keep the next Wednesday countdown and queue link', async () => {
  const { html, text } = await render(null, 'previous', null);
  assert.match(text, /temporarily unavailable/);
  assert.match(html, /data-countdown="2026-12-16T00:00:00\.000Z"/);
});

const pulseImports = {
  'next/link': ({ href, children }) => createElement('a', { href }, children),
  '@/lib/api': {},
  '@/lib/pulse-ticker': load('src/lib/pulse-ticker.ts'),
};
const { ActivityLine } = load('src/components/directory/CommunityActivity.tsx', pulseImports);
const { HomePulse } = load('src/components/home/HomePulse.tsx', {
  ...pulseImports,
  './CommunityActivityToast': () => null,
  '@tanstack/react-query': { useQuery: ({ initialData }) => ({ data: initialData }) },
});
const opened = {
  type: 'viewed', who: 'Someone', place: { city: 'Ixelles-Elsene', country: 'BE' },
  what: 'Superpowers', href: '/plugins/superpowers', at: '2026-12-15T12:38:00Z',
};
function activity(events, options = {}) {
  const pulse = { generated_at: new Date(Tuesday.now()).toISOString(), events };
  return renderToStaticMarkup(createElement(ActivityLine, { pulse, now: Tuesday.now(), index: 0, ...options }));
}

function launchStats(stats, events = []) {
  const pulse = { generated_at: new Date(Tuesday.now()).toISOString(), events, stats };
  return renderToStaticMarkup(createElement(HomePulse, { pulse }));
}

test('the launch card can recover from a server timeout through the shared live query', () => {
  assert.equal(renderToStaticMarkup(createElement(HomePulse, { pulse: null })), '');
  const { HomePulse: Recovered } = load('src/components/home/HomePulse.tsx', {
    ...pulseImports,
    './CommunityActivityToast': () => null,
    '@tanstack/react-query': { useQuery: ({ initialData, queryKey }) => {
      assert.equal(initialData, undefined);
      assert.equal(queryKey.join('/'), 'stats/pulse');
      return { data: { stats: { visitors_24h: 1234, launches: { total: 4 }, installs: { total: 10 } }, events: [] } };
    } },
  });
  assert.match(renderToStaticMarkup(createElement(Recovered, { pulse: null })), /1,234/);
});

test('launch listings and submission omit the metrics panel and activity ticker', () => {
  for (const path of ['page', 'ShowcaseClient', 'submit/page', 'submit/SubmitLaunchClient']) {
    const source = fs.readFileSync(`src/app/launches/${path}.tsx`, 'utf8');
    assert.doesNotMatch(source, /HomePulse|\/stats\/pulse|<ActivityLine|\{stats\}/);
  }
});

test('the launch hero reuses public portraits and only reports known registration counts', async () => {
  const { HomeMembers } = load('src/components/directory/HomeHero.tsx', {
    'server-only': {},
    'next/link': pulseImports['next/link'],
    '@/lib/community-count': load('src/lib/community-count.ts'),
    '@/lib/api-server': { fetchApi: async () => ({ members: [{ username: 'alex', name: 'Alex' }] }) },
    '@/app/members/members.module.css': {},
    '@/data/studio/catalog': {},
    '@/data/studio/catalog-page': {},
    '@/app/studio/MediaPreviewLink': () => null,
    '@/data/web-templates': {},
    '@/data/home-selections': {},
    './home-hero.module.css': {},
    './HomeMemberPortrait': () => null,
    './HomeSkillPreview': () => null,
  });
  const renderMembers = async joinedLast7Days => renderToStaticMarkup(await HomeMembers({ joinedLast7Days }));
  const html = await renderMembers(217);
  assert.match(html, /href="\/u\/alex"/);
  assert.match(html, /href="\/members"/);
  assert.match(html.replace(/<[^>]*>/g, ''), /5K\+ community members/);
  assert.match(html, /217 joined in the last 7 days/);
  assert.match(await renderMembers(0), /0 joined in the last 7 days/);
  for (const missing of [undefined, null, -1]) assert.doesNotMatch(await renderMembers(missing), /joined in/);
});

test('the homepage activity line cycles only through real entries with the original time and link', () => {
  const events = [opened, { type: 'joined', who: 'Ada', href: '/u/ada', at: '2026-12-15T12:59:00Z' }];
  const html = activity(events);
  assert.match(html, /href="\/plugins\/superpowers"/);
  assert.match(html.replace(/<[^>]*>/g, ''), /Someone in Ixelles-Elsene, Belgium opened Superpowers · 22m ago/);
  assert.doesNotMatch(html, /href="\/stats"/);
  assert.match(activity(events, { index: 1 }).replace(/<[^>]*>/g, ''), /Ada joined the community · 1m ago/);
  assert.equal(activity(events, { index: 2 }), html);
});

test('launch stats keep the production labels, subtotals, activity and open stats links', () => {
  const html = launchStats({
    visitors_24h: 1040, page_views_24h: 2597, live_now: 1,
    launches: { total: 281, week: 56 }, installs: { total: 3687, today: 71 },
  }, [opened]);
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  assert.match(text, /visitors_24h 1,040 ▲ 1 online now page_views_24h 2,597 apps_launched 281 ▲ \+56 this week install_actions 3,687 ▲ \+71 today/);
  assert.match(text, /Someone in Ixelles-Elsene, Belgium opened Superpowers · 22m ago/);
  assert.match(html, /href="\/stats"/);
  assert.match(html, /href="\/plugins\/superpowers"/);
});

test('zero counts stay visible without activity or positive deltas', () => {
  const html = launchStats({
    visitors_24h: 0, page_views_24h: 0, live_now: 0,
    launches: { total: 0, week: 0 }, installs: { total: 0, today: 0 },
  });
  assert.equal(html.match(/>0</g)?.length, 4);
  assert.doesNotMatch(html, /online now|this week|today|aria-live|Someone/);
});

test('empty, stale, future or unsafe activity is hidden without demo replacements', () => {
  assert.equal(activity([]), '');
  assert.equal(activity([opened], { now: Tuesday.now() + 121000 }), '');
  for (const overrides of [{ at: 'invalid' }, { at: '2026-12-14T00:00:00Z' }, { at: '2026-12-16T00:00:00Z' }, { href: '//example.com' }]) {
    assert.equal(activity([{ ...opened, ...overrides }]), '');
  }
});


test('submission hero keeps authentication states, form entry, countdown and members', () => {
  const { LaunchEntry } = load('src/app/launches/submit/LaunchStart.tsx', {
    '@/lib/launch-options': load('src/lib/launch-options.ts'),
    './launch-submit.module.css': {},
    '@/components/auth/SignInDialog': { useSignIn: () => ({}) },
  });
  const props = { countdown: createElement('time', null, 'Wednesday countdown'), members: '5K+ members',
    loading: false, signedIn: false, readOnly: false, initialUrl: '' };
  const render = overrides => renderToStaticMarkup(createElement(LaunchEntry, { ...props, ...overrides }));
  const signedOut = render({});
  assert.match(signedOut, /<header/);
  assert.match(signedOut, /Wednesday countdown/);
  assert.match(signedOut, /5K\+ members/);
  assert.match(signedOut, /Sign in to launch/);
  assert.match(signedOut, /verified badge for free.*\$29 once.*premium website link/);
  assert.match(signedOut, /What are you launching\?/);
  assert.match(signedOut, /<label for="launch-website".*?>Website URL<\/label>/);
  const signedIn = render({ signedIn: true, initialUrl: 'https://example.test' });
  assert.match(signedIn, /value="https:\/\/example.test"/);
  assert.match(signedIn, />Continue</);
  assert.match(signedIn, />Fill it in manually</);
  assert.doesNotMatch(signedIn, /Sign in to launch/);
  for (const state of [{ loading: true }, { readOnly: true, signedIn: true }]) {
    assert.doesNotMatch(render(state), /<form|Sign in to launch/);
  }
});

test('submission guide keeps real leaders and every native FAQ disclosure', () => {
  const { LaunchGuide, LAUNCH_FAQ } = load('src/app/launches/submit/LaunchGuide.tsx', {
    './launch-submit.module.css': {},
    '@/components/seo/JsonLd': { BreadcrumbSchema: () => null, JsonLd: () => null },
    '@/lib/launch-options': { LAUNCH_LINK_PRICE: 29 },
  });
  const render = leaders => renderToStaticMarkup(createElement(LaunchGuide, { leaders }));
  const html = render(createElement('h2', { id: 'top-launches' }, 'Actual leaders'));
  assert.match(html, /aria-labelledby="top-launches"/);
  assert.match(html, /Actual leaders/);
  assert.match(html, /aria-labelledby="launch-questions"/);
  assert.equal((html.match(/<details/g) || []).length, LAUNCH_FAQ.length);
  assert.equal((html.match(/<summary/g) || []).length, LAUNCH_FAQ.length);
  for (const { q } of LAUNCH_FAQ) assert.ok(html.includes(q));
  assert.doesNotMatch(render(null), /aria-labelledby="top-launches"/);
  assert.match(render(null), /Launch questions/);
});
