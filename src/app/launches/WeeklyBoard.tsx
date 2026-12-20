"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarDays, ChevronDown } from "lucide-react";
import { formatLaunchWeek, type LaunchSummary } from "@/lib/launch-weeks";
import type { LaunchBoard } from "@/lib/server/launch-board";
import { LaunchInfo, NextLaunch } from "./LaunchInfo";
import styles from "./weekly.module.css";

export default function WeeklyBoard({ board, summary, hasHero = false, weekHref }: {
  board?: LaunchBoard;
  summary: LaunchSummary;
  hasHero?: boolean;
  weekHref: (week: string) => string;
}) {
  const router = useRouter();
  const current = board?.current ?? summary.current_week;
  const selected = board?.selected ?? "all";
  const weeks = board?.weeks ?? [];

  return (
    <header id="leaderboard" tabIndex={-1} className={styles.board}>
      {hasHero ? <h2 className="sr-only">Launch leaderboard</h2> : <div className={styles.intro}>
        <div>
          <h1>Launch leaderboard</h1>
          <p><NextLaunch summary={summary} /></p>
        </div>
        <LaunchInfo summary={summary} />
      </div>}
      <div className={styles.controls}>
        <nav className={styles.tabs} aria-label="Launch leaderboards">
          <Link href={weekHref("all")} aria-current={selected === "all" ? "page" : undefined}>All launches <span>{board && board.liveCount + board.previousCount}</span></Link>
          <Link href={weekHref("current")} aria-current={selected === current ? "page" : undefined}>This week <span>{board?.liveCount}</span></Link>
          {weeks.slice(0, 3).map((week) => (
            <Link key={week} className={styles.recent} href={weekHref(week)} prefetch={false}
              aria-current={selected === week ? "page" : undefined} aria-label={formatLaunchWeek(week)}>
              {formatLaunchWeek(week, true)}
            </Link>
          ))}
        </nav>
        {weeks.length > 0 && (
          <label className={styles.selector}>
            <CalendarDays size={14} aria-hidden />
            <select aria-label="Browse launch weeks" value={selected} onChange={(event) => router.push(weekHref(event.target.value))}>
              <option value="all">All weeks</option>
              <option value={current}>{formatLaunchWeek(current)}</option>
              <option value="previous">All previous weeks</option>
              {!weeks.includes(selected) && !["previous", "all", current].includes(selected) && <option value={selected}>{formatLaunchWeek(selected)}</option>}
              {weeks.map((week) => <option key={week} value={week}>{formatLaunchWeek(week)}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden />
          </label>
        )}
      </div>
    </header>
  );
}
