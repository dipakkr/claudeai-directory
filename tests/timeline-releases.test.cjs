/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(fileName, imports = {}) {
  const file = `${__dirname}/../src/app/anthropic-claude-release-timelines/${fileName}`;
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName, compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: name => imports[name] ?? require(name) });
  return exports;
}

const { ENTRIES, CHRONO, LAST_UPDATED, PAGE_PATH, RELEASE_SUMMARY, groupOf } = load('timeline-data.ts');
const posts = load('release-posts.ts');
const byId = new Map(ENTRIES.map(entry => [entry.id, entry]));

test('the header summary links to the newest three entries in timeline order', () => {
  const { href, total, latest } = RELEASE_SUMMARY;
  assert.equal(href, PAGE_PATH);
  assert.equal(total, ENTRIES.length);
  assert.deepEqual(Array.from(latest, item => item.id), [...CHRONO].reverse().slice(0, 3).map(item => item.id));
  for (const item of latest) {
    const entry = byId.get(item.id);
    assert.equal('description' in item, false);
    assert.equal(item.title, entry.shortTitle ?? entry.title);
    assert.equal(item.date, entry.date);
    assert.equal(item.icon, entry.menuIcon ?? entry.channel ?? entry.kind);
  }
});

test('release activity shows fourteen UTC days ending on the review date, including empty days', () => {
  const { days } = RELEASE_SUMMARY.activity;
  assert.equal(days.length, 14);
  for (const [index, entry] of days.entries()) {
    const date = new Date(LAST_UPDATED);
    date.setUTCDate(date.getUTCDate() - 13 + index);
    const day = date.toISOString().slice(0, 10);
    assert.equal(entry.date, date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }));
    assert.equal(entry.count, ENTRIES.filter(item => item.date === day).length, day);
  }
});

test('every timeline anchor has a unique ID, a reviewed date and a first-party source', () => {
  assert.equal(byId.size, ENTRIES.length);
  const dates = Array.from(CHRONO, entry => entry.date);
  assert.deepEqual(dates, [...dates].sort());
  for (const entry of ENTRIES) {
    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.equal(new Date(entry.date).toISOString().slice(0, 10), entry.date);
    assert.ok(entry.date <= LAST_UPDATED, entry.id);
    const url = new URL(entry.sourceUrl);
    assert.equal(url.protocol, 'https:');
    assert.ok(/(^|\.)(anthropic|claude)\.com$/.test(url.hostname) ||
      (url.hostname === 'github.com' && url.pathname.startsWith('/anthropics/')), entry.sourceUrl);
  }
});

test('Duet preview, Duet rollout and Explore beta are separate app events with separate announcements', () => {
  const cases = [
    ['claude-duet-preview', '2026-10-21', '2112984664256241837'],
    ['claude-duet', '2026-12-10', '2131090969177334183'],
    ['claude-explore', '2026-12-09', '2130738235211129256'],
  ];
  for (const [id, date, postId] of cases) {
    const entry = byId.get(id);
    assert.equal(entry.date, date);
    assert.equal(groupOf(entry), 'products');
    assert.equal(posts.postUrl(posts.RELEASE_POSTS[id]), `https://x.com/claudeai/status/${postId}`);
  }
  assert.equal(groupOf(byId.get('messages-async-tools')), 'api');
  assert.equal(groupOf(byId.get('claude-code-2-1-346')), 'code');
});

test('every curated X announcement is a direct link in server HTML before the preview fetch', () => {
  const Preview = load('XPostPreview.tsx', {
    './release-posts': posts,
    './defer-preview': load('defer-preview.ts'),
  }).default;
  for (const [id, post] of Object.entries(posts.RELEASE_POSTS)) {
    const release = byId.get(id);
    assert.ok(release, id);
    const url = posts.postUrl(post);
    assert.match(url, /^https:\/\/x\.com\/(claudeai|ClaudeDevs|AnthropicAI)\/status\/\d+$/);
    const html = renderToStaticMarkup(React.createElement(Preview, { post, releaseTitle: release.title }));
    assert.ok(html.includes(`href="${url}"`), id);
    assert.ok(html.includes(`@${post.account}`));
    assert.doesNotMatch(html, /Announcement link pending/);
  }
});

test('every release gets an X source or an explicitly labeled release-specific search', () => {
  for (const entry of ENTRIES) {
    const link = posts.releaseXLink(entry);
    const url = new URL(link.href);
    assert.equal(url.origin, 'https://x.com');
    const post = posts.RELEASE_POSTS[entry.id];
    if (post) {
      assert.equal(link.label, 'X post');
      assert.equal(url.href, posts.postUrl(post));
    } else {
      assert.equal(link.label, 'Search on X');
      assert.equal(url.pathname, '/search');
      const query = url.searchParams.get('q');
      assert.match(query, /Claude/i);
      const [, from, to] = query.match(/ since:([\d-]+) until:([\d-]+)$/);
      assert.ok(from <= entry.date && entry.date < to);
      if (entry.id.startsWith('claude-code-2-')) assert.ok(query.includes(entry.title.split(' ').pop()));
    }
  }
  assert.equal(posts.releaseXLink(byId.get('claude-1')).href, posts.releaseXLink(byId.get('claude-instant')).href);
  const future = posts.releaseXLink({ id: 'future-feature', title: 'Reports & analysis', date: '2027-01-01' });
  assert.match(new URL(future.href).searchParams.get('q'), /Reports & analysis since:2026-12-29 until:2027-01-09/);
});

test('latest shortcuts pick a public model, a numbered Code release and current channel entries', () => {
  const { LATEST_RELEASES, LAST_RELEASE_DATE } = load('timeline-data.ts');
  assert.equal(LAST_RELEASE_DATE, CHRONO.at(-1).date);
  const newest = [...CHRONO].reverse();
  const [model,code,apps,api] = LATEST_RELEASES.map(r => r.entry);
  assert.equal(model.id, newest.find(e => e.kind === 'model' && !e.restricted).id);
  assert.equal(code.id, newest.find(e => e.channel === 'code' && /^Claude Code \d/.test(e.title)).id);
  assert.equal(apps.id, newest.find(e => e.kind === 'product' && !e.channel).id);
  assert.equal(api.id, newest.find(e => e.channel === 'api').id);
});

test('calendar groups matching dates in archive order and skips months without releases', () => {
  const { calendarMonth, recordDay } = load('release-calendar.ts');
  const days = {};
  assert.equal(calendarMonth(days, ''), null);
  recordDay(days, '2024-02-29', 'first');
  recordDay(days, '2024-02-29', 'second');
  recordDay(days, '2023-12-31', 'older');
  const feb = calendarMonth(days, '');
  assert.equal(feb.label, 'February 2024');
  assert.equal(feb.dates.length, 29);
  assert.equal(feb.offset, 3);
  assert.equal(feb.count, 2);
  assert.equal(feb.dates[28].release.first, 'first');
  assert.equal(feb.dates[28].release.count, 2);
  assert.equal(feb.dates[27].release, undefined);
  assert.equal(feb.previous, '2023-12');
  assert.equal(feb.next, undefined);
  const dec = calendarMonth(days, feb.previous);
  assert.equal(dec.next, '2024-02');
  assert.equal(dec.previous, undefined);
  assert.equal(dec.count, 1);
});

test('Opus and Sonnet 5.6 have separate records and share one announcement', () => {
  for (const family of ['opus', 'sonnet']) {
    const id = `claude-${family}-5-6`;
    const entry = byId.get(id);
    assert.equal(entry.date, '2026-12-21');
    assert.equal(groupOf(entry), family);
    assert.equal(entry.modelId, id);
    assert.equal(entry.context, '1M');
    assert.equal(posts.releaseXLink(entry).href, 'https://x.com/claudeai/status/2135097185549070631');
    assert.equal(entry.related.href, '/claude-reset-tracker');
    assert.equal(byId.get(`claude-${family}-5-5`).current, undefined);
    assert.equal(ENTRIES.filter(e => e.family === family && e.current).length, 1);
  }
});
