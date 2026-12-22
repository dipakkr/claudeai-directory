"use client";

import { useState, type KeyboardEvent } from "react";
import { boosts, codex, displayDate, events, gapDays, monthlyOffers, previousGap, resetStats, resets, reviewed, type Announcement } from "./history";
import styles from "./tracker.module.css";

const series = [
  { name: "Free resets", items: resets, tone: "banked" },
  { name: "Usage boosts", items: boosts, tone: "boost" },
  { name: "Codex resets", items: codex, tone: "codex" },
];
const earliest = new Date(Math.min(...[...events, ...codex].map(e => Date.parse(e.date))));
const start = Date.UTC(earliest.getUTCFullYear(), earliest.getUTCMonth());
const through = new Date(reviewed);
const end = Date.UTC(through.getUTCFullYear(), through.getUTCMonth() + 1);
const months: string[] = [];
for (const d = new Date(start); d.getTime() < end; d.setUTCMonth(d.getUTCMonth() + 1)) {
  months.push(d.toISOString());
}
const x = (date: string) => (Date.parse(date) - start) / (end - start) * 100;
const modes = ["Long waits", "Cumulative", "Per month"] as const;
type Mode = typeof modes[number];
type Selection = { selected: Announcement; select: (item: Announcement) => void };



function move(e: KeyboardEvent<HTMLButtonElement>) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const buttons = Array.from(e.currentTarget.parentElement!.querySelectorAll("button"));
  const next = buttons[buttons.indexOf(e.currentTarget) + (e.key === "ArrowLeft" ? -1 : 1)];
  if (next) { next.focus({ preventScroll: true }); next.click(); }
}

function Monthly({ items, selected, select, max }: Selection & { items: Announcement[]; max: number }) {
  return <div className={styles.monthly}>
    {months.map(m => {
      const group = monthlyOffers(items, m);
      if (!group.length) return <span key={m}/>;
      const label = displayDate(m).slice(0, 3) + " · " + group.map(item => item.name).join(", ");
      return <button key={m} type="button" aria-label={label} title={label}
        aria-pressed={group.includes(selected)} onKeyDown={move}
        onClick={() => select(group[(group.indexOf(selected) + 1) % group.length])}>
        {group.length}<span style={{ height: 48 * group.length / max }}/>
      </button>;
    })}
  </div>;
}

// Leave room for the duration label even when one endpoint is raised.
function arcHeight(y1: number, y2: number, span: number) {
  return Math.max(26, Math.min(y1, y2) - Math.min(42, span * 1.55));
}

function Lane({ lane, mode, selected, select, max }: Selection & { lane: typeof series[number]; mode: Mode; max: number }) {
  const { items, tone } = lane;
  const cumulative = mode === "Cumulative";
  let raised = false;
  const points: { item: Announcement; left: number; y: number; crowded: boolean }[] = [];
  const entries = [...items].reverse();
  for (const [i, item] of entries.entries()) {
    const left = x(item.date);
    const close = i > 0 && left - x(entries[i-1].date) < 6;
    raised = close && !raised;
    const y = cumulative ? 84 - 70 * (i + 1) / max : raised ? 40 : 71;
    const crowded = close || (i + 1 < entries.length && x(entries[i + 1].date) - left < 6);
    points.push({ item, left, y, crowded });
  }
  const last = points[points.length - 1];
  return <div className={styles.lane} data-view={mode} data-tone={tone} role="group" aria-label={lane.name}>
    {mode === "Per month" ? <Monthly max={max} items={items} selected={selected} select={select}/> : <>
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        {cumulative ? <path d={`M0 84 ${points.map(p => "H"+p.left*10+" V"+p.y).join(" ")} H${x(reviewed+"T23:59:59Z")*10}`}/>
          : points.slice(1).map((p, i) => {
            const prev = points[i];
            const span = p.left - prev.left;
            const apex = arcHeight(p.y, prev.y, span);
            const control = 2 * apex - (prev.y + p.y) / 2;
            return <path key={p.item.date} data-selected={p.item === selected}
              d={`M${prev.left*10} ${prev.y} Q${(p.left+prev.left)*5} ${control} ${p.left*10} ${p.y}`}/>;
          })}
        {!cumulative && items !== codex && x(reviewed) > last.left &&
          <path strokeDasharray="4 5" d={`M${last.left*10} ${last.y} Q${(last.left+x(reviewed))*5} 12 ${x(reviewed)*10} 71`}/>}
      </svg>
      {!cumulative && points.slice(1).map((p, i) => {
        const prev = points[i];
        const span = p.left - prev.left;
        if (span < 11) return null;
        const gap = gapDays(prev.item.date, p.item.date);
        return <span className={styles.arcLabel} key={p.item.date}
          style={{left: (prev.left + span / 2)+"%", top: arcHeight(p.y, prev.y, span)+"%"}}>
          {gap}d
        </span>;
      })}
      {points.map(({ item, left, y, crowded }, i) => {
        const label = [items === codex ? "Codex" : "Claude", displayDate(item.date), item.category, item.name].join(" · ");
        return <button key={item.date} type="button" aria-pressed={selected === item} className={styles.point}
          aria-label={label} data-crowded={crowded || undefined} style={{left:left+"%", top:y+"%"}} onClick={() => select(item)} onKeyDown={move}>
          {cumulative && !crowded && <b aria-hidden="true">{i + 1}</b>}
          <span aria-hidden="true" data-side={left > 70 ? "right" : left < 30 ? "left" : "middle"}>
            {displayDate(item.date)} · {item.name}
          </span>
        </button>;
      })}
    </>}
  </div>;
}

export default function OfferChart({ compare, selected, select }: Selection & { compare: boolean }) {
  const [mode, setMode] = useState<Mode>("Long waits");
  const rows = series.slice(0, compare ? 3 : 2);
  const max = Math.max(...rows.flatMap(row => mode === "Per month"
    ? months.map(month => monthlyOffers(row.items, month).length) : [row.items.length]));
  return <>
    {resetStats && <dl className={styles.stats} aria-label="Claude promotional resets">
      <div><dt>Free resets</dt><dd>{resets.length}</dd></div>
      <div><dt>Average gap</dt><dd>{resetStats.average}d</dd></div>
      <div><dt>Longest gap</dt><dd>{resetStats.longest}d</dd></div>
      <div><dt>Previous gap</dt><dd>{previousGap(resets[0])?.days}d</dd></div>
    </dl>}
    <div className={styles.chartTools}>
      <div className={styles.modes} role="group" aria-label="Chart view">
        {modes.map(m => <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>)}
      </div>
      <div className={styles.legend}><i/> Free reset <i/> Usage boost {compare && <><i/> Codex sample</>}</div>
    </div>
    <div className={styles.chart}>
      <div className={styles.keys}>
        {rows.map(row => {
          return <div key={row.name} data-tone={row.tone}>{row.name}
            <small>{row.items.length} {row.items === codex ? "sample dates" : "updates"}</small>
          </div>;
        })}
      </div>
      <div className={styles.viewport}>
        <div className={styles.plot}>
          {months.map((m,i) => <span key={m} className={styles.month} style={{left: (mode === "Per month" ? 100*i/months.length : x(m))+"%"}}>
            {displayDate(m).slice(0,3)}</span>)}
          {rows.map(lane => <Lane max={max} key={lane.name} lane={lane} mode={mode} selected={selected} select={select}/>)}
        </div>
      </div>
    </div>
  </>;
}
