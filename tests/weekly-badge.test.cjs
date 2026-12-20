/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');
const ts = require('typescript');

// Freeze the clock at rollover, directly after Dec 2–8 results become eligible.
class Wednesday extends Date {
  constructor(...args) { super(...(args.length ? args : ['2026-12-09T00:00:00Z'])); }
}
function load(file, imports = {}) {
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const context = { exports: {}, URL, Response, Date: Wednesday, require: name => {
    if (!imports[name]) throw new Error('Unexpected import ' + name);
    return imports[name];
  } };
  vm.runInNewContext(output, context);
  return context.exports;
}

const weeks = load('src/lib/launch-weeks.ts');
const awards = load('src/lib/weekly-badge.ts', { '@/lib/launch-weeks': weeks });
const winner = { id: 'sample-app', status: 'listed', launch_week: '2026-12-02', weekly_rank: 1, weekly_winner: true };
function badge(project = winner, query = 'style=weekly', slug = 'sample-app', calls = []) {
  const route = load('src/app/badge/[slug]/route.ts', {
    '@/lib/weekly-badge': awards,
    '@/lib/launch-weeks': weeks,
    '@/lib/api-server': { fetchApi: async (path, options) => {
      calls.push({ path, options });
      if (project instanceof Error) throw project;
      return project;
    } },
  });
  return route.GET(new Request('https://example.test/badge/' + encodeURIComponent(slug) + '?' + query), {
    params: Promise.resolve({ slug }),
  });
}

// Reusable offline previews use the same route and frozen results as the tests.
module.exports = { badge, winner };
if (require.main !== module) return;

test('only public, finalized medals from a closed Wednesday week qualify', () => {
  const ineligible = [
    { status: undefined }, { status: 'queued' }, { status: 'rejected' }, { status: 'pending_badge' },
    { weekly_rank: 0 }, { weekly_rank: 4 }, { weekly_rank: 1.5 }, { weekly_rank: '1' }, { weekly_rank: null },
    { weekly_winner: false }, { weekly_winner: undefined }, { weekly_winner: 'true' },
    { launch_week: '2026-12-09' }, { launch_week: '2026-12-16' }, { launch_week: '2026-12-01' },
    { launch_week: '2026-02-31' }, { launch_week: 'invalid' }, { launch_week: null }, { launch_week: undefined },
  ];
  for (const patch of ineligible) assert.equal(awards.weeklyAwardRank({ ...winner, ...patch }), null);
});

test('the public route derives rank and week from the launch alone, in both badge themes', async () => {
  for (const rank of [1, 2, 3]) {
    const project = { ...winner, weekly_rank: rank, title: '<script>alert(0)</script>' };
    assert.equal(awards.weeklyAwardRank(project), rank);
    for (const theme of ['light', 'dark']) {
      const calls = [];
      const res = await badge(project, 'style=weekly&rank=99&week=2000-02-01&theme=' + theme, project.id, calls);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].path, '/showcase/sample-app');
      assert.equal(calls[0].options.revalidate, 0);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type'), /image\/svg\+xml/);
      assert.equal(res.headers.get('content-disposition'), null);
      assert.match(res.headers.get('content-security-policy'), /default-src 'none'/);
      const svg = await res.text();
      assert.match(svg, /width="288" height="80"/);
      assert.ok(svg.includes('Built with Claude · Weekly #' + rank + ' · Dec 2 – 8, 2026 · claudeai.directory'));
      assert.ok(svg.includes(theme === 'dark' ? '#1C1A17' : '#FFFFFF'));
      assert.doesNotMatch(svg, /<script|#99\b|2000-02-01|<image|<foreignObject/);
    }
  }
});

test('unknown, mismatched, unfinished and unranked launches never return a badge', async () => {
  for (const project of [null, { ...winner, id: 'other' }, { ...winner, weekly_winner: false }, { ...winner, launch_week: '2026-12-09' },
    { ...winner, status: 'rejected' }, { ...winner, weekly_rank: 4 }, { id: winner.id, status: 'listed', upvotes: 99 }]) {
    const res = await badge(project, 'style=weekly&rank=1&weekly_winner=true&download=1');
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(await res.text(), '');
  }
  const failure = await badge(new Error('API timeout'));
  assert.equal(failure.status, 503);
  assert.equal(failure.headers.get('cache-control'), 'no-store');
  for (const slug of ['..', 'a/b', '']) {
    const calls = [];
    assert.equal((await badge(winner, 'style=weekly', slug, calls)).status, 404);
    assert.equal(calls.length, 0);
  }
});

test('the download uses a safe filename and the same SVG as the embed', async () => {
  const download = await badge(winner, 'style=weekly&download=1');
  assert.equal(download.headers.get('content-disposition'), 'attachment; filename="built-with-claude-weekly.svg"');
  assert.equal(await download.text(), await (await badge()).text());
});

test('a week spanning New Year keeps both years in the label and a compact visible date', async () => {
  const svg = await (await badge({ ...winner, launch_week: '2025-12-31' })).text();
  assert.match(svg, /aria-label="[^"]+Dec 31, 2025 – Jan 6, 2026/);
  assert.match(svg, /Dec 31–Jan 6, 2026<\/text>/);
});

test('ordinary listing styles retain their behavior and cannot accidentally claim an award', async () => {
  for (const query of ['', 'style=launched', 'style=minimal', 'style=upvotes', 'style=other&rank=1']) {
    const res = await badge(null, query);
    assert.equal(res.status, 200);
    const svg = await res.text();
    assert.match(svg, /Listed on Claude AI Directory/);
    assert.doesNotMatch(svg, /Weekly #/);
  }
});
