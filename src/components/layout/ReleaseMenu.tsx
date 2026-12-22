"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight, Box, Braces, CalendarDays, ChevronDown, ChevronRight, Flag,
  Monitor, Orbit, PanelsTopLeft, PenTool, SquareTerminal, X,
} from "lucide-react";
import type { RELEASE_SUMMARY } from "@/app/anthropic-claude-release-timelines/timeline-data";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import shell from "@/components/directory/directory-shell.module.css";
import ModelMark from "./ModelMark";
import styles from "./release-menu.module.css";

type Summary = typeof RELEASE_SUMMARY;
const ReleaseSummary = createContext<Summary | null>(null);
const icons = {
  api: Braces, code: SquareTerminal, cube: Box, design: PenTool, desktop: Monitor,
  model: Orbit, milestone: Flag, product: PanelsTopLeft,
};

function ReleaseActivity({ days, range }: Summary["activity"]) {
  const peak = Math.max(1, ...days.map(day => day.count));
  const total = days.reduce((sum, day) => sum + day.count, 0);
  return (
    <>
      <div>
        <h2>Claude releases</h2>
        <p>{total} {total === 1 ? "update" : "updates"} <span aria-hidden>·</span> {range}</p>
      </div>
      <svg className={styles.activity} viewBox={`0 0 ${days.length * 7} 32`} role="img"
        aria-label={`Daily updates: ${days.map(day => `${day.date}: ${day.count}`).join(", ")}`}>
        {days.map(({ date, count }, i) => {
          const height = count ? 32 * count / peak : 2;
          return (
            <g key={date} transform={`translate(${i * 7} 0)`}>
              <title>{`${date} · ${count} ${count === 1 ? "update" : "updates"}`}</title>
              <rect width="7" height="32" fill="transparent" />
              <rect x="1.5" y={32 - height} width="4" height={height} rx="1.5"
                opacity={count ? 0.48 + 0.52 * count / peak : 0.2} />
            </g>
          );
        })}
      </svg>
    </>
  );
}

export function ReleaseSummaryProvider({ value, children }: { value: Summary; children: ReactNode }) {
  return <ReleaseSummary.Provider value={value}>{children}</ReleaseSummary.Provider>;
}

export default function ReleaseMenu() {
  const summary = useContext(ReleaseSummary);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (!summary?.latest.length) return null;
  const close = () => setOpen(false);
  const latestDate = summary.latest[0];
  const sharedDate = summary.latest.every(item => item.date === latestDate.date);
  // Native fragment navigation lets the timeline reveal entries hidden by a filter.
  const onTimeline = pathname === summary.href;
  const ReleaseLink = onTimeline ? "a" : Link;
  const linkProps = { onClick: close, prefetch: onTimeline ? undefined : false };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={styles.trigger} aria-label="What’s new in Claude"
        aria-controls={open ? "claude-release-updates" : undefined}>
        <span className={styles.dot} aria-hidden />
        <CalendarDays className={styles.calendar} size={17} aria-hidden />
        <span className={styles.label}>What’s new in Claude</span>
        <ChevronDown size={13} aria-hidden />
      </PopoverTrigger>
      <PopoverContent id="claude-release-updates" className={`${shell.tokens} ${styles.panel}`} aria-label="Latest Claude releases"
        align="end" sideOffset={9} collisionPadding={12}>
        <div className={styles.heading}>
          <ReleaseActivity {...summary.activity} />
          <button type="button" onClick={close} aria-label="Close release summary"><X size={16} aria-hidden /></button>
        </div>
        <div className={styles.section}>
          Latest
          {sharedDate && <time dateTime={latestDate.date}>{latestDate.dateLabel}</time>}
        </div>
        <ol className={styles.timeline}>
          {summary.latest.map(({ id, title, date, dateLabel, icon, family }) => {
            const Icon = icons[icon];
            return (
              <li key={id}>
                <ReleaseLink className={styles.update} aria-current={open && onTimeline && window.location.hash === `#${id}` ? "location" : undefined} href={`${summary.href}#${id}`} {...linkProps}>
                  <span className={styles.marker} data-icon={icon} aria-hidden>
                    {icon === "model" && family ? <ModelMark family={family} /> : <Icon size={21} strokeWidth={1.7} />}
                  </span>
                  <strong>{title}</strong>
                  {!sharedDate && <time dateTime={date}>{dateLabel}</time>}
                  <ChevronRight className={styles.chevron} size={15} aria-hidden />
                </ReleaseLink>
              </li>
            );
          })}
        </ol>
        <ReleaseLink href={onTimeline ? "#timeline-filters" : summary.href} className={styles.all} {...linkProps}>
          View full timeline <span>{summary.total} {summary.total === 1 ? "update" : "updates"}</span>
          <ArrowRight size={16} aria-hidden />
        </ReleaseLink>
      </PopoverContent>
    </Popover>
  );
}
