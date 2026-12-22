/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const context = { exports: {} };
const file = fs.readFileSync('src/app/claude-reset-tracker/time.ts', 'utf8');
vm.runInNewContext(ts.transpileModule(file, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { calendarEvent, countdown, makeTimer, storedTimer, HOUR } = context.exports;
const now = new Date('2026-12-22T00:15').getTime();
function from(kind, method, values) {
  const fields = new FormData();
  for (const [key, value] of Object.entries(values)) fields.set(key, String(value));
  return makeTimer(kind, method, fields, now);
}
test('first message starts five elapsed hours, including across midnight', () => {
  const t = from('session','start',{date:'2026-12-21',time:'23:15'});
  assert.equal(t.end, now + 4 * HOUR);
  assert.equal(t.estimated,true);
  assert.equal(typeof from('session','start',{date:'2026-12-21',time:'19:15'}),'string');
  assert.equal(typeof from('session','start',{date:'2026-12-22',time:'00:16'}),'string');
});
test('weekly requires a reset and supports local or Unix time', () => {
  const fields = {date:'2026-12-25',time:'00:15'};
  const t = from('weekly','reset',fields);
  assert.equal(t.end, now + 72 * HOUR);
  assert.equal(t.estimated,false);
  assert.equal(from('weekly','unix',{unix:t.end/1000}).end,t.end);
  assert.equal(typeof from('weekly','unix',{unix:t.end}),'string');
  assert.equal(typeof from('weekly','start',fields),'string');
  assert.equal(typeof from('session','reset',fields),'string');
});
test('relative inputs and display handle week boundary, rounding and expiry', () => {
  const t = from('weekly','remaining',{days:7});
  assert.equal(countdown(t.end-now),'7d 00:00:00');
  assert.equal(countdown(1),'00:00:01');
  assert.equal(countdown(-1),'00:00:00');
  assert.equal(from('session','remaining',{hours:5}).end,now+5*HOUR);
  for (const v of [{hours:5,minutes:1},{minutes:60},{minutes:-1},{hours:0.5},{}])
    assert.equal(typeof from('session','remaining',v),'string');
});
test('bad local values cannot create timers, expired timers do not roll over', () => {
  for (const v of ['oops', 'null', '{}', '{"end":9999999999999,"estimated":false}'])
    assert.equal(storedTimer(v,'session',now),null);
  assert.equal(storedTimer(JSON.stringify({end:now-1,estimated:true}),'session',now).end,now-1);
});
test('calendar includes an absolute UTC start and one reminder, no recurrence', () => {
  const event = calendarEvent('session',Date.UTC(2026,11,22,3,30),now);
  assert.match(event,/DTSTART:20261222T033000Z\r\n/);
  assert.match(event,/TRIGGER:PT0S/);
  assert.doesNotMatch(event,/RRULE/);
});

const historyModule = { exports: {} };
const historySource = fs.readFileSync('src/app/claude-reset-tracker/history.ts', 'utf8');
vm.runInNewContext(ts.transpileModule(historySource, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText, historyModule);
const { activeOffers, boosts, boost, codex, deadlineInfo, elapsed, events, latest, previousGap, resets } = historyModule.exports;
test('holiday boost and banked reset have independent Pacific deadlines', () => {
  const at = iso => activeOffers(Date.parse(iso));
  assert.equal(at('2026-12-21T18:59:59Z').length, 1);
  const opened = at('2026-12-21T19:00:00Z');
  assert.equal(opened.length, 3);
  assert.equal(opened[0].name, boost.name);
  assert.equal(at('2026-12-25T07:59:59Z').length, 3);
  assert.equal(at('2026-12-25T08:00:00Z').length, 2);
  assert.ok(!at('2026-12-25T08:00:00Z').some(item => item.name === latest.name));
  assert.equal(at('2027-01-03T23:59:59Z')[0].name, boost.name);
  assert.equal(at('2027-01-04T00:00:00Z')[0].name, 'Fable 5.2 resets');
  assert.equal(at('2027-03-09T07:59:59Z').length, 1);
  assert.equal(at('2027-03-09T08:00:00Z').length, 0);
});
test('wait starts at the final expiry, even when an earlier campaign outlasts newer offers', () => {
  const panel = iso => historyModule.exports.offerPanelState(Date.parse(iso));
  assert.equal(panel('2026-11-01T00:00Z').lastExpired, undefined);
  for (const instant of ['2026-12-21T19:00Z', '2026-12-25T08:00Z', '2027-01-04T00:00Z', '2027-03-09T07:59:59Z']) {
    assert.equal(panel(instant).lastExpired, undefined);
  }
  const end = '2027-03-09T08:00:00Z';
  const { offers, lastExpired } = panel(end);
  assert.equal(offers.length, 0);
  assert.equal(lastExpired.name, 'Fable 5.2 resets');
  assert.equal(elapsed(lastExpired.offer.ends, Date.parse(end)), '<1 min');
  assert.equal(elapsed(lastExpired.offer.ends, Date.parse('2027-03-10T11:00Z')), '1d 3h');
});
test('only claimable resets and temporary boost announcements appear, with independent gaps', () => {
  assert.equal(resets.length, 4);
  assert.equal(boosts.length, 5);
  assert.equal(events.length, resets.length + boosts.length);
  assert.equal(latest.category, 'Claimable reset');
  assert.equal(previousGap(latest).days, 40.9);
  assert.equal(previousGap(boost).previous.category, 'Usage boost');
  assert.equal(previousGap(codex[0]).previous, codex[1]);
  assert.equal(previousGap(codex.at(-1)), null);
  assert.equal(previousGap(resets.at(-1)), null);
  assert.equal(new Set(resets.map(item => item.href)).size, resets.length);
  assert.ok(events.every((e,i) => !i || Date.parse(events[i-1].date) >= Date.parse(e.date)));
  for (const e of [...events,...codex]) assert.match(e.href, /^https:\/\/(x\.com|support\.claude\.com|help\.openai\.com)\//);
  assert.equal(elapsed(latest.date, Date.parse('2026-12-21T21:54Z')), '2h 54m');
  assert.equal(elapsed(latest.date, Date.parse('2026-12-23T20:00Z')), '2d 1h');
});

test('offer deadlines display the last claimable minute and exact boost end in Pacific time', () => {
  assert.equal(deadlineInfo(latest).text, 'Dec 24, 2026, 11:59 PM PT');
  assert.equal(deadlineInfo(boost).text, 'Jan 3, 2027, 4:00 PM PT');
  assert.equal(deadlineInfo(resets[2]).text, 'Mar 8, 2027, 11:59 PM PT');
  assert.equal(deadlineInfo(codex[0]), null);
});

test('completed promotional intervals exclude boosts, provider samples and the ongoing wait', () => {
  const { resetStats, monthlyOffers, gapDays } = historyModule.exports;
  assert.equal(resetStats.longest, 48.1);
  assert.equal(resetStats.average, 30);
  assert.equal(gapDays(codex.at(-1).date, codex[0].date), 166);
  assert.equal(monthlyOffers(resets, '2026-11').length, 2);
  assert.equal(monthlyOffers(resets, '2026-10').length, 0);
  assert.equal(monthlyOffers(boosts, '2026-08').length, 2);
});
test('local deadlines roll over into the next day and progress respects the last claim minute', () => {
  const { localDeadline, offerProgress, offerId } = historyModule.exports;
  assert.match(localDeadline(latest, 'Asia/Kolkata'), /Dec 25, 2026, 1:29 PM/);
  assert.match(localDeadline(boost, 'Asia/Kolkata'), /Jan 4, 2027, 5:30 AM/);
  assert.notEqual(offerId(latest), offerId(boost));
  const start = Date.parse(latest.date), end = Date.parse(latest.offer.ends);
  assert.equal(offerProgress(latest, start).percent, 100);
  assert.equal(offerProgress(latest, (start + end) / 2).percent, 50);
  assert.equal(offerProgress(latest, end - 30000).label, '<1m');
  assert.equal(offerProgress(latest, end + 1).percent, 0);
});

test('Codex promotional announcements are distinct, ordered and counted by campaign', () => {
  assert.equal(new Set(codex.map(e => e.href)).size, codex.length);
  assert.ok(codex.every((e,i) => !i || e.date < codex[i-1].date));
  assert.equal(previousGap(codex[0]).days, 12);
  assert.equal(historyModule.exports.monthlyOffers(codex, '2026-09').length, 2);
  assert.equal(historyModule.exports.monthlyOffers(codex, '2026-10').length, 1);
});
