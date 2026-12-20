/* eslint-disable @typescript-eslint/no-require-imports -- node:test uses CommonJS. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const paths = {
  '@/lib/server/launch-board': 'src/lib/server/launch-board.ts',
  '@/lib/launch-weeks': 'src/lib/launch-weeks.ts',
  '@/lib/home-community': 'src/lib/home-community.ts',
  '@/lib/launch-options': 'src/lib/launch-options.ts',
};

function load(file) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const context = { exports: {}, URL, require(name) {
    if (paths[name]) return load(paths[name]);
    if (name === '@/lib/api-server') return { fetchApi: () => { throw new Error('No live requests in tests'); } };
    return require(name);
  } };
  vm.runInNewContext(code, context);
  return context.exports;
}

const { launchCatalogueFilters, launchCataloguePage, topLaunches } = load('src/lib/server/launch-catalogue.ts');
const all = launchCatalogueFilters({});
const catalogue = () => Array.from({ length: 128 }, (_, index) => ({
  id: `launch-${index}`,
  title: `Launch ${index}`,
  description: `A tool by maker ${index}.`,
  app_url: `https://launch-${index}.example.test`,
  author_id: `maker-${index}`,
  author_name: `Maker ${index}`,
  status: 'listed',
  created_at: '2026-11-01',
  upvotes: index < 10 ? 128 : 128 - index,
  category: index === 120 ? 'MCP server' : 'Web app',
  topics: index === 120 ? ['Marketing & SEO'] : [],
}));

test('all ranked launches are reachable beyond 100 with stable ties and no duplicate rows', () => {
  const projects = catalogue();
  projects[127].featured = true;
  projects[126].badge_verified = true;
  projects.push({ ...projects[30], id: 'legacy-duplicate', upvotes: 0, created_at: '2026-10-01' });
  projects.push({ ...projects[31], id: 'draft', status: 'pending_badge' });

  const ids = [];
  let cursor;
  do {
    // An upstream rank tie can change the order of the raw response between requests.
    const page = launchCataloguePage(projects.reverse(), all, cursor);
    assert.ok(page);
    assert.ok(page.items.length < projects.length);
    ids.push(...page.items.map(({ id }) => id));
    cursor = page.nextCursor;
  } while (cursor);

  assert.equal(ids.length, 128);
  assert.equal(new Set(ids).size, 128);
  assert.deepEqual(ids.slice(0, 2), ['launch-127', 'launch-126']);
  assert.ok(ids.indexOf('launch-120') > 100);
  assert.ok(!ids.includes('draft') && !ids.includes('legacy-duplicate'));
});

test('search, category and topic match across the full catalogue before pagination', () => {
  const criteria = launchCatalogueFilters({ search: '  LAUNCH 120  ', filter: 'mcp', topic: 'marketing-seo' });
  const page = launchCataloguePage(catalogue(), criteria);
  assert.deepEqual(Array.from(page.items, ({ id }) => id), ['launch-120']);
  assert.equal(page.total, 1);
  assert.equal(page.nextCursor, null);
  assert.equal(page.filters.find(({ id }) => id === 'all').count, 128);
  assert.equal(page.filters.find(({ id }) => id === 'mcp').count, 1);
  assert.equal(page.topics.find(({ name }) => name === 'Marketing & SEO').count, 1);
});

test('filtered totals cover all pages and counts reflect the selected week before filtering', () => {
  const criteria = launchCatalogueFilters({ week: 'previous', filter: 'web', search: 'Launch' });
  const projects = catalogue();
  const page = launchCataloguePage(projects, criteria);
  assert.equal(page.total, 127);
  assert.ok(page.items.length < page.total);
  assert.equal(launchCataloguePage(projects, criteria, page.nextCursor).total, 127);
  assert.equal(page.filters.find(({ id }) => id === 'all').count, 128);
  assert.equal(page.topics.find(({ name }) => name === 'Marketing & SEO').count, 1);
});

test('zero-count selections remain visible and invalid URL values fall back to all', () => {
  const criteria = launchCatalogueFilters({ week: 'previous', filter: 'mcp', topic: 'marketing-seo' });
  const page = launchCataloguePage(catalogue().slice(0, 10), criteria);
  assert.equal(page.total, 0);
  assert.equal(page.nextCursor, null);
  assert.equal(page.filters.find(({ id }) => id === 'mcp').count, 0);
  assert.equal(page.topics.find(({ name }) => name === 'Marketing & SEO').count, 0);
  assert.equal(page.filters.some(({ id }) => id === 'open'), false);
  const invalid = launchCatalogueFilters({ filter: 'bogus', topic: 'bogus' });
  assert.equal(invalid.filter, 'all');
  assert.equal(invalid.topic, '');
});

test('a changed ranking rejects the old cursor before it can skip or repeat an item', () => {
  const projects = catalogue();
  const first = launchCataloguePage(projects, all);
  projects[125].upvotes = 200;
  assert.equal(launchCataloguePage(projects, all, first.nextCursor), null);
  const refreshed = launchCataloguePage(projects, all);
  assert.equal(refreshed.items[0].id, 'launch-125');
  assert.ok(launchCataloguePage(projects, all, refreshed.nextCursor));
});

const { launchSchedule, isLaunchWeek, formatLaunchWeek } = load('src/lib/launch-weeks.ts');
const { launchBoard } = load('src/lib/server/launch-board.ts');
const current = '2026-12-09';
const entry = (index, extra = {}) => ({
  ...catalogue()[index], launch_week: current, weekly_upvotes: 4, queued_at: '2026-12-07T00:00:00Z', ...extra,
});

test('homepage shows the three highest weekly scores across all launch types', () => {
  const { current_week, next_launch_at } = launchSchedule();
  const live = (index, extra) => entry(index, { launch_week: current_week, ...extra });
  const result = topLaunches([
    live(120, { weekly_upvotes: 50 }),
    live(2, { featured: true, weekly_upvotes: 1 }), live(1),
    live(5, { category: 'Agent', weekly_upvotes: 3 }),
    live(3, { status: 'queued', weekly_upvotes: 20 }),
    live(4, { launch_week: next_launch_at.slice(0, 10), weekly_upvotes: 90 }),
    catalogue()[6],
  ]);
  assert.equal(result.week, 'current');
  assert.deepEqual(Array.from(result.apps, p => [p.id, p.boardRank]), [['launch-120', 1], ['launch-1', 2], ['launch-5', 3]]);
});

const liveWeek = launchSchedule().current_week;
const weeksAgo = n => new Date(Date.parse(liveWeek) - n * 7 * 86400000).toISOString().slice(0, 10);

test('homepage never fills open places with releases from an older week', () => {
  const closed = [
    entry(3, { launch_week: weeksAgo(1), weekly_rank: 4 }),
    entry(1, { launch_week: weeksAgo(2), weekly_rank: 1 }),
  ];
  const live = topLaunches([...closed, entry(120, { launch_week: liveWeek })]);
  assert.deepEqual(Array.from(live.apps, p => p.id), ['launch-120']);
  const result = topLaunches(closed);
  assert.equal(result.week, 'previous');
  assert.equal(result.apps.length, 0);
  const legacy = [
    { ...catalogue()[5], created_at: weeksAgo(2) },
    { ...catalogue()[120], created_at: weeksAgo(3), listed_at: weeksAgo(1) },
  ];
  assert.deepEqual(Array.from(topLaunches(legacy).apps, p => p.id), ['launch-120']);
  assert.equal(topLaunches([]).apps.length, 0);
});

test('the podium follows the selected week and leaves missing medal places vacant', () => {
  const projects = [
    entry(1, { launch_week: liveWeek }),
    entry(2, { launch_week: weeksAgo(1), weekly_rank: 1 }),
    entry(3, { launch_week: weeksAgo(2), weekly_rank: 2 }),
    entry(4, { launch_week: weeksAgo(2), weekly_rank: 3 }),
    entry(5, { launch_week: weeksAgo(2), weekly_rank: 4, upvotes: 999 }),
  ];
  const podium = selection => Array.from(topLaunches(projects, selection).apps, p => [p.id, p.boardRank]);
  assert.deepEqual(podium('all'), [['launch-1', 1]]);
  assert.deepEqual(podium('previous'), [['launch-2', 1]]);
  assert.deepEqual(podium(weeksAgo(2)), [['launch-3', 2], ['launch-4', 3]]);
});

test('only automatic podium selection falls back when the requested week is empty', () => {
  const projects = [entry(1, { launch_week: weeksAgo(1), weekly_rank: 1 })];
  assert.equal(topLaunches(projects, 'all').apps[0].id, 'launch-1');
  assert.equal(topLaunches(projects, 'current').apps.length, 0);
  assert.equal(topLaunches(projects, weeksAgo(2)).apps.length, 0);
});

test('the next Wednesday is exclusive, in UTC, across year boundaries', () => {
  const before = launchSchedule(new Date('2026-12-08T23:59:59.999Z'));
  assert.equal(before.current_week, '2026-12-02');
  assert.equal(before.next_launch_at, '2026-12-09T00:00:00.000Z');
  const during = launchSchedule(new Date(before.next_launch_at));
  assert.equal(during.current_week, current);
  assert.equal(during.next_launch_at, '2026-12-16T00:00:00.000Z');
  assert.equal(launchSchedule(new Date('2027-01-01T05:00:00Z')).current_week, '2026-12-30');
  assert.equal(isLaunchWeek('2026-12-07'), false);
  assert.equal(isLaunchWeek('2026-02-31'), false);
  assert.equal(formatLaunchWeek('2026-12-02'), 'Dec 2 – 8, 2026');
  assert.match(formatLaunchWeek('2026-12-30'), /2027/);
});

test('ranking is weekly, ties go to earlier entries, and private or previous listings cannot compete', () => {
  const projects = [
    entry(4, { status: 'queued', weekly_upvotes: 999 }),
    entry(5, { launch_week: '2026-12-16', weekly_upvotes: 500 }),
    entry(0, { paid_listing: true, featured: true, weekly_upvotes: 1 }),
    entry(1, { launch_week: '2026-12-02', weekly_winner: true, weekly_rank: 1 }),
    entry(2, { queued_at: '2026-12-08T10:00:00Z' }),
    entry(3), entry(7, { status: 'rejected' }), catalogue()[8],
  ];
  const live = launchBoard(projects, 'auto', current);
  assert.equal(live.board.selected, current);
  assert.equal(live.board.liveCount, 3);
  assert.equal(live.board.previousCount, 2);
  assert.deepEqual(Array.from(live.rows, p => p.id), ['launch-3', 'launch-2', 'launch-0']);
  const previous = launchBoard(projects, 'previous', current);
  assert.deepEqual(Array.from(previous.rows, p => p.id), ['launch-1','launch-8']);
  assert.equal(launchBoard(catalogue(), 'auto', current).board.selected, 'previous');
  const combined = launchBoard(projects, 'all', current);
  assert.deepEqual(Array.from(combined.rows, p => [p.id, p.releaseWeek, p.boardRank]), [
    ['launch-3', current, 1], ['launch-2', current, 2], ['launch-0', current, 3],
    ['launch-1', '2026-12-02', 1], ['launch-8', '2026-10-28', 1],
  ]);
});

test('the launch list breaks equal votes by verified site badge, then time, before filtering', () => {
  const [a, b, c, d, e] = catalogue();
  const listed = day => new Date(Date.parse(weeksAgo(1)) + day * 86400000).toISOString();
  const projects = [
    { ...a, upvotes: 2, admin_verified: true, paid_listing: true, featured: true, listed_at: listed(0) },
    { ...b, upvotes: 2, badge_verified: true, listed_at: listed(2) },
    { ...c, upvotes: 2, badge_verified: true, listed_at: listed(1) },
    { ...d, upvotes: 3, badge_verified: false, listed_at: listed(3) },
    { ...e, upvotes: 1, badge_verified: true, listed_at: listed(0) },
  ];
  const criteria = launchCatalogueFilters({ week: 'all' });
  const page = launchCataloguePage(projects, criteria);
  assert.deepEqual(Array.from(page.items, p => p.id), [d.id, c.id, b.id, a.id, e.id]);
  assert.equal(launchCataloguePage(projects, { ...criteria, search: a.title }).items[0].boardRank, 4);
  assert.deepEqual(Array.from(topLaunches(projects).apps, p => p.id), [d.id, c.id, b.id]);
});

test('official weekly ties retain queue order regardless of badge verification', () => {
  const early = entry(1, { badge_verified: false });
  const late = entry(2, { badge_verified: true, queued_at: '2026-12-08T10:00:00Z' });
  assert.deepEqual(Array.from(launchBoard([late, early], 'current', current).rows, p => p.id), [early.id, late.id]);
});

test('legacy listings use UTC publication weeks without awarding retroactive wins', () => {
  const [a, b, c] = catalogue();
  const projects = [
    { ...a, listed_at: '2026-12-02 00:00:00.123456' },
    { ...b, listed_at: 'invalid', created_at: '2026-12-01T23:59:59.999' },
    { ...c, listed_at: '2026-12-02T03:00:00+05:30' },
  ];
  const { rows } = launchBoard(projects, 'previous', current);
  assert.deepEqual(Array.from(rows, p => [p.id, p.releaseWeek]), [
    ['launch-0', '2026-12-02'], ['launch-2', '2026-11-25'], ['launch-1', '2026-11-25'],
  ]);
  assert.ok(rows.every(p => !p.launch_week && !p.weekly_rank && !p.weekly_winner));
  assert.deepEqual(Array.from(launchBoard(projects, '2026-12-02', current).rows, p => p.id), ['launch-0']);
});

test('weekly ranks survive filtering and a page break before the next release week', () => {
  const source = catalogue();
  const recent = source.slice(10, 36).map(p => ({ ...p, listed_at: '2026-11-04' }));
  const projects = [...recent, source[1]];
  const criteria = launchCatalogueFilters({ week: 'all' });
  const first = launchCataloguePage(projects, criteria);
  assert.deepEqual({ ...first.weekCounts }, { '2026-11-04': 26, '2026-10-28': 1 });
  assert.ok(first.nextCursor);
  const last = launchCataloguePage(projects.reverse(), criteria, first.nextCursor);
  assert.equal(last.nextCursor, null);
  const rows = [...first.items, ...last.items];
  assert.deepEqual(rows.map(p => p.id), [...recent.map(p => p.id), 'launch-1']);
  assert.deepEqual(rows.slice(-3).map(p => p.boardRank), [25, 26, 1]);
  const filtered = launchCataloguePage(projects, { ...criteria, search: 'Launch 35' });
  assert.deepEqual({ ...filtered.weekCounts }, { '2026-11-04': 1 });
  assert.equal(filtered.items[0].boardRank, 26);
  // A changed week invalidates a cursor even when every launch keeps its position.
  source[1].listed_at = '2026-10-21';
  assert.equal(launchCataloguePage(projects, criteria, first.nextCursor), null);
});

test('past positions are frozen and filtering never awards new podium places', () => {
  const closed = [
    entry(1, { weekly_rank: 1, weekly_upvotes: 8, upvotes: 8, weekly_winner: true }),
    entry(2, { weekly_rank: 4, weekly_upvotes: 3, upvotes: 74, paid_listing: true, weekly_winner: false }),
  ];
  const page = launchCataloguePage(closed, launchCatalogueFilters({ week: current, search: 'Launch 2' }));
  assert.equal(page.items[0].boardRank, 4);
  assert.equal(page.items[0].weekly_winner, false);
  assert.equal(launchCataloguePage(closed, launchCatalogueFilters({ week: 'all' })).items[1].boardRank, 4);
  assert.equal(launchBoard(closed, current, '2026-12-16').rows[0].id, 'launch-1');
});


test('scroll feed groups loaded cursor pages in descending weeks without repeating headings', () => {
  const { launchFeedGroups } = load('src/lib/launch-weeks.ts');
  const current = '2026-12-16', last = '2026-12-09', older = '2026-12-02';
  const groups = launchFeedGroups([{ id: 'a', releaseWeek: current }, { id: 'b', releaseWeek: current }, { id: 'c', releaseWeek: last }, { id: 'd', releaseWeek: '' }, { id: 'e', releaseWeek: older }], current, { [current]: 2, [last]: 1, [older]: 1 }, true);
  assert.deepEqual([...groups.keys()], [current, last, older, '']);
  assert.deepEqual(Array.from(groups.get(current), item => item.id), ['a', 'b']);
});

test('the last calendar week is not the latest populated week; omit unconfirmed empty sections', () => {
  const { launchFeedGroups, previousLaunchWeek } = load('src/lib/launch-weeks.ts');
  const current = '2026-12-16', last = '2026-12-09', older = '2026-12-02';
  assert.equal(previousLaunchWeek(current), last);
  assert.equal(previousLaunchWeek('2027-01-06'), '2026-12-30');
  const archive = [{ id: 'old', releaseWeek: older }];
  const groups = launchFeedGroups(archive, current, { [older]: 1 }, true);
  assert.deepEqual([...groups.keys()], [current, last, older]);
  assert.equal(groups.get(current).length, 0);
  assert.equal(groups.get(last).length, 0);
  assert.deepEqual([...launchFeedGroups(archive, current, undefined, true).keys()], [older]);
  assert.deepEqual([...launchFeedGroups(archive, current, { [older]: 1 }, false).keys()], [older]);
  const partial = launchFeedGroups([{ id: 'a', releaseWeek: current }], current, { [current]: 2 }, true);
  assert.deepEqual([...partial.keys()], [current]);
});
