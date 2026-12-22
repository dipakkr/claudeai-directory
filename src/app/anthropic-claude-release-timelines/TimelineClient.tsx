"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";
import { useEffect, useState, type ReactNode } from "react";
import { CalendarDays, ChartNoAxesColumn, Check, ChevronDown, ChevronLeft, ChevronRight, Link2, Search, Share2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import shell from "@/components/directory/directory-shell.module.css";
import { calendarMonth, recordDay, type ReleaseDays } from "./release-calendar";
import styles from "./timeline.module.css";

export function ReleaseLink({ entryId, href, children }: { entryId: string; href: string; children: ReactNode }) {
  return <Link href={href} prefetch={false} className={styles.related}
    onClick={() => track("release_resource_clicked", { release: entryId, destination: href })}>
    {children}
  </Link>;
}

export function CopyLinkButton({ url, label = "Copy link", compact = false }: { url: string; label?: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch { setState("failed"); }
    setTimeout(() => setState("idle"), 1800);
  };
  return (
    <button type="button" onClick={copy} title={label} aria-label={`${label}: ${url}`}>
      {state === "copied" ? <Check size={14} /> : <Link2 size={14} />}
      <span aria-live="polite" className={compact && state === "idle" ? "sr-only" : undefined}>
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label}
      </span>
    </button>
  );
}

export function TimelineActions({ stats, sharing }: { stats: ReactNode; sharing: ReactNode }) {
  return <>
    <Dialog>
      <DialogTrigger aria-controls="timeline-stats"><ChartNoAxesColumn size={15} aria-hidden /> Model stats</DialogTrigger>
      <DialogContent id="timeline-stats" className={`${shell.tokens} ${styles.stats}`}>
        <div>
          <DialogTitle>Model release stats</DialogTitle>
          <DialogDescription>Generally available Claude models, by release date.</DialogDescription>
        </div>
        {stats}
      </DialogContent>
    </Dialog>
    <Popover>
      <PopoverTrigger aria-controls="timeline-share"><Share2 size={14} aria-hidden /> Share</PopoverTrigger>
      <PopoverContent id="timeline-share" className={`${shell.tokens} ${styles.share}`} align="start" aria-label="Share timeline">
        {sharing}
      </PopoverContent>
    </Popover>
  </>;
}

function ReleaseCalendar({ days }: { days: ReleaseDays }) {
  const [selected, setSelected] = useState("");
  const month = calendarMonth(days, selected);
  if (!month) return <p className={styles.noDates}>No dates match these filters.</p>;

  return <section className={styles.calendar} aria-label="Release calendar">
    <div className={styles.month}>
      <h2 aria-live="polite">{month.label}</h2>
      <button type="button" disabled={!month.previous} aria-label="Previous month with releases"
        onClick={() => setSelected(month.previous)}><ChevronLeft size={16} aria-hidden /></button>
      <button type="button" disabled={!month.next} aria-label="Next month with releases"
        onClick={() => setSelected(month.next)}><ChevronRight size={16} aria-hidden /></button>
    </div>
    <div className={styles.days}>
      {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => <span key={d} aria-hidden>{d}</span>)}
      {month.dates.map(({ date, number, release }) => {
        const style = number === 1 ? { gridColumnStart: month.offset + 1 } : undefined;
        if (!release) return <span key={date} style={style} aria-hidden>{number}</span>;
        const label = new Date(date).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })
          + " · " + release.count + (release.count === 1 ? " release" : " releases");
        return <a key={date} style={style} href={`#${release.first}`} title={label}
          aria-label={label} data-level={Math.min(5, 1 + Math.floor(release.count / 2))}>{number}</a>;
      })}
    </div>
    <div className={styles.key}>
      <span>{month.count} {month.count === 1 ? "release" : "releases"}</span>
      <span aria-hidden>1 {[1, 2, 3, 4, 5].map(level => <i key={level} data-level={level} />)} 8+</span>
    </div>
  </section>;
}

function ResourceToggle() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [open]);
  return <button className={styles.resourceToggle} aria-expanded={open} aria-controls="release-navigator"
    type="button" onClick={() => setOpen(!open)}>
    Release calendar & resources <ChevronDown size={15} aria-hidden />
  </button>;
}

type Filters = { category: string; family: string; year: string; search: string };
const defaults: Filters = { category: "all", family: "", year: "", search: "" };
type Option = { value: string; label: string };
type FilterProps = { targetId: string; options: (Option & { count: number })[]; families: Option[]; years: number[];
  initialDays: ReleaseDays; resources: ReactNode; children: ReactNode; };

// Update the calendar in the same pass as the server-rendered archive.
function filterEntries(timeline: HTMLElement, filters: Filters) {
  const category = filters.family || filters.category;
  const terms = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const days: ReleaseDays = {};
  let matches = 0;
  timeline.dataset.filter = category;
  for (const section of timeline.querySelectorAll<HTMLElement>("[data-year]")) {
    const inYear = !filters.year || section.dataset.year === filters.year;
    let found = false;
    for (const row of section.querySelectorAll<HTMLElement>("li[data-groups]")) {
      let show = inYear && (category === "all" || row.dataset.groups?.split(" ").includes(category));
      if (show && terms.length) {
        // Match the release itself, regardless of whether its optional X preview has loaded.
        const text = [row.id, ...Array.from(row.querySelectorAll("h3, h3 ~ p, code, time"), node => node.textContent)].join(" ").toLowerCase();
        show = terms.every(term => text.includes(term));
      }
      row.hidden = !show;
      if (show) {
        found = true;
        matches++;
        const date = row.querySelector("time")?.dateTime;
        if (date) recordDay(days, date, row.id);
      }
    }
    section.hidden = !found;
  }
  return { matches, days };
}

export function TimelineExplorer({ targetId, options, families, years, initialDays, resources, children }: FilterProps) {
  const [filters, setFilters] = useState(defaults);
  const [{ matches, days }, setResults] = useState({ matches: options[0].count, days: initialDays });

  useEffect(() => {
    const timeline = document.getElementById(targetId);
    if (!timeline) return;
    const syncHash = () => {
      const hash = window.location.hash;
      const target = document.getElementById(hash.slice(1));
      const inArchive = target && timeline.contains(target);
      if (inArchive && target.getClientRects().length) return;
      if (hash && hash !== "#x-posts" && hash !== "#timeline-filters" && !inArchive) return;
      const next = hash === "#x-posts" ? { ...defaults, category: "x" } : defaults;
      setFilters(next);
      setResults(filterEntries(timeline, next));
      if (inArchive) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
      if (hash === "#x-posts") document.getElementById("timeline-filters")?.scrollIntoView({ block: "start" });
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [targetId]);

  function update(change: Partial<Filters>) {
    const timeline = document.getElementById(targetId);
    if (!timeline) return;
    const next = { ...filters, ...change };
    const bar = document.getElementById("timeline-filters");
    const wasSticky = bar && bar.getBoundingClientRect().top < 70;
    setFilters(next);
    setResults(filterEntries(timeline, next));
    const hash = next.category === "x" ? "#x-posts" : "";
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
    }
    if (wasSticky) bar.scrollIntoView({ block: "start", behavior: "instant" });
  }

  const refined = filters.search.trim() || filters.year || filters.family;
  return (<>
    <div id="timeline-filters" className={styles.filterAnchor} />
    <div className={styles.filterBar}>
      <div role="toolbar" aria-label="Filter timeline" className={styles.toolbar}>
        <div className={styles.tabs}>
          {options.map(({value, label, count}) => (
            <button key={value} id={value === "x" ? "x-posts" : undefined} type="button"
              aria-label={`${label} ${count}`} aria-pressed={filters.category === value} aria-controls={targetId}
              onClick={() => update({ category: value, family: "" })}>
              {value === "code" || value === "api" ? <>
                <span className={styles.longLabel}>{label}</span>
                <span className={styles.shortLabel} aria-hidden>{value === "code" ? "Code" : "API"}</span>
              </> : label}
              {!filters.year && !filters.search.trim() && <span className={styles.count}>{count}</span>}
            </button>
          ))}
        </div>
        <div className={styles.fields}>
          <label className={styles.search}>
            <Search size={15} aria-hidden />
            <input type="search" placeholder="Search releases…" aria-label="Search releases" maxLength={120}
              value={filters.search} onChange={e => update({ search: e.target.value })} />
          </label>
          <label className={styles.select}>
            <CalendarDays size={14} aria-hidden />
            <select aria-label="Filter by year" value={filters.year} onChange={e => update({ year: e.target.value })}>
              <option value="">All years</option>
              {years.map(year => <option key={year}>{year}</option>)}
            </select>
            <ChevronDown size={13} aria-hidden />
          </label>
        </div>
      </div>
      {(refined || filters.category === "models" || matches === 0) && (
        <div className={styles.refine}>
          {filters.category === "models" && (
            <label className={styles.select}>
              <select aria-label="Filter by model family" value={filters.family} onChange={e => update({ family: e.target.value })}>
                <option value="">All model families</option>
                {families.map(item => <option value={item.value} key={item.value}>{item.label}</option>)}
              </select>
              <ChevronDown size={13} aria-hidden />
            </label>
          )}
          <span role="status">{matches ? `${matches} ${matches === 1 ? "release" : "releases"}` : "No matching releases"}</span>
          <button type="button" onClick={() => update(defaults)}><X size={13} aria-hidden /> Clear filters</button>
        </div>
      )}
    </div>
    <div className={styles.layout}>
      {children}
      <aside className={styles.side} aria-label="Release resources">
        <ResourceToggle />
        <div id="release-navigator" className={styles.navigator}>
          <ReleaseCalendar days={days} key={JSON.stringify(filters)} />
          {resources}
        </div>
      </aside>
    </div>
  </>);
}
