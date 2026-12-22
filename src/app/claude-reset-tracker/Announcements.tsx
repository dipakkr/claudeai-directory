"use client";

import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Gift, Timer, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import {
  offerPanelState, codex, deadlineInfo, displayDate, elapsed, events,
  latest, previousGap, type Announcement, type ActiveOffer,
} from "./history";
import OfferChart from "./OfferChart";
import { OfferTiming } from "./OfferActions";
import styles from "./tracker.module.css";

function Source({ item }: { item: Announcement }) {
  return <a className={styles.source} href={item.href} target="_blank" rel="noopener noreferrer"
    aria-label={`Original source for ${item.name}, ${displayDate(item.date)}`}>
    {item.href.includes("x.com/") ? "Original post" : codex.includes(item) ? "OpenAI" : "Claude Help"} <ArrowUpRight size={13}/>
  </a>;
}

function deadline(item: Announcement) {
  const value = deadlineInfo(item);
  return value && <time dateTime={value.iso}>{value.text}</time>;
}

function Terms({ item, featured = false }: { item: ActiveOffer; featured?: boolean }) {
  const reset = item.category === "Claimable reset";
  return <div className={styles.terms}>
    <p><strong>Eligible plans</strong> · {item.offer.audience}</p>
    <p>{item.offer.details}</p>
    {!reset && <p>{item.note} Prior usage stays on your meter. Verified Ultra accounts get the weekly benefit only. Fable counts only when included in the plan. API calls, credits and third-party cloud platforms are excluded.</p>}
    {item.offer.exclusions && <p>{item.offer.exclusions}</p>}

    <div className={styles.official}>{!featured && <><Source item={item}/> · </>}{deadline(item)}</div>
  </div>;
}

function useClock() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(() => { if (!document.hidden) tick(); }, 10000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, []);
  return now;
}

export function Announcements() {
  const now = useClock();
  return <><OfferPanel now={now}/><Archive now={now}/></>;
}

function OfferPanel({ now }: { now: number }) {
  const { offers, lastExpired } = offerPanelState(now);
  const rest = offers.slice(2);
  return <section aria-label="Public offers">
    <div className={styles.highlights}>
      {offers.slice(0, 2).map(item => {
        const reset = item.category === "Claimable reset";
        return <article key={item.offer.key} className={styles.offer} data-reset={reset}>
          <div className={styles.eyebrow}>
            {reset ? <><Gift size={16}/> Claimable reset</> : <><Zap size={16}/> Automatic boost</>}
            <Source item={item}/>
          </div>
          <h2>{item.name}</h2>
          <OfferTiming item={item} now={now}>
            <Terms item={item} featured/>
          </OfferTiming>
        </article>;
      })}
      {lastExpired && <aside className={styles.wait}>
        <h2 className={styles.eyebrow}><Timer size={16}/> Current wait</h2>
        <strong role="timer">{elapsed(lastExpired.offer.ends, now)}</strong>
        <p>Since the last Claude offer ended</p>
        <a className={styles.source} href={lastExpired.href} target="_blank" rel="noopener noreferrer">
          {lastExpired.name} · <time dateTime={lastExpired.offer.ends}>{displayDate(lastExpired.offer.ends)} UTC</time>
          <ArrowUpRight size={13}/>
        </a>
      </aside>}
      {!offers.length && !lastExpired && <article className={styles.offer}>
        <h2>{now ? "No open offers on record" : "Checking offer dates…"}</h2>
      </article>}
    </div>
    {rest.length > 0 && <div className={styles.overview}>
      {rest.map(item => {
        const reset = item.category === "Claimable reset";
        return <article key={item.offer.key} className={styles.promotion} data-reset={reset}>
          <div className={styles.offerTitle}>
            <span aria-hidden="true">{reset ? <Gift size={19}/> : <Zap size={19}/>}</span>
            <div><h2>{item.name}</h2><small>{reset ? "Claimable reset" : "Automatic boost"}</small></div>
          </div>
          <OfferTiming item={item} now={now}>
            <Terms item={item}/>
          </OfferTiming>
        </article>;
      })}
    </div>}
  </section>;
}

function gapLabel(item: Announcement) {
  const gap = previousGap(item);
  if (!gap) return "First recorded in this series";
  const days = gap.days;
  return `${days} ${days === 1 ? "day" : "days"} since ${displayDate(gap.previous.date).split(",")[0]}`;
}

const combined = [...events, ...codex].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
function Archive({ now }: { now: number }) {
  const [compare, setCompare] = useState(false);
  const [selected, select] = useState(latest);
  const [filter, setFilter] = useState("All");
  const list = compare ? combined : events;
  const index = list.indexOf(selected);
  const provider = codex.includes(selected) ? "Codex" : "Claude";
  const results = list.filter(item => filter === "All" || item.category === filter);

  return <section id="history" className={styles.archive}>
    <div className={styles.chartHeader}>
      <div><h2>Offer timeline</h2>
        <p>Claude promotions · {displayDate(events[events.length - 1].date).slice(0, 3)} – {displayDate(events[0].date).slice(0, 3)} {events[0].date.slice(0, 4)} UTC</p></div>
      <button type="button" className={styles.compare} aria-pressed={compare} onClick={() => {
        if (compare && codex.includes(selected)) select(latest);
        setCompare(!compare);
      }}><span aria-hidden="true"/> Compare Codex</button>
    </div>
    {compare && <p className={styles.comparison}>Codex · {codex.length} selected announcements. Gaps reflect this sample only.</p>}
    <OfferChart compare={compare} selected={selected} select={select}/>
    <div className={styles.selection}>
      <div className={styles.readout} aria-live="polite" aria-atomic="true">
        <div className={styles.meta}><time dateTime={selected.date}>{displayDate(selected.date)}</time>
          <span>{provider} · {selected.category}</span>
          {now >= Date.parse(selected.date) && !codex.includes(selected) && <span>{elapsed(selected.date, now)} ago</span>}
          <span>{gapLabel(selected)}</span>
        </div>
        <h3>{selected.name}</h3><p>{selected.note}</p>
        {selected.offer && now >= Date.parse(selected.offer.ends) && <p>Expired · {deadline(selected)}</p>}
        <Source item={selected}/>
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous event" disabled={index === list.length - 1} onClick={() => select(list[index+1])}><ChevronLeft size={17}/></button>
        <button type="button" aria-label="Next event" disabled={index === 0} onClick={() => select(list[index-1])}><ChevronRight size={17}/></button>
      </div>
    </div>
    <details className={styles.log}>
      <summary>All {list.length} announcements <ChevronDown size={16}/></summary>
      <p>Gaps compare the same type of offer from one provider. Codex dates have day precision.</p>
      <div className={styles.filters} aria-label="Filter announcements" role="group">
        {["All", "Claimable reset", "Usage boost"].map(value => <button key={value} aria-pressed={filter === value}
          onClick={() => setFilter(value)}>{value}</button>)}
      </div>
      {results.map(item => <a key={item.date + item.category} href={item.href} className={styles.event} target="_blank" rel="noopener noreferrer">
        <time dateTime={item.date}>{displayDate(item.date).split(",")[0]}</time>
        <div><small>{codex.includes(item) ? "Codex" : "Claude"} · {item.category} · {gapLabel(item)}</small><strong>{item.name}</strong><p>{item.note}</p></div><ArrowUpRight size={16}/>
      </a>)}
    </details>
  </section>;
}
