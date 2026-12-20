import "server-only";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, History, Triangle } from "lucide-react";
import { LaunchRank } from "@/components/launches/LaunchRank";
import { LaunchLogo } from "@/components/launches/LaunchListRow";
import { fetchApi } from "@/lib/api-server";
import { formatLaunchWeek, launchSchedule, type LaunchSummary } from "@/lib/launch-weeks";
import { topLaunches } from "@/lib/server/launch-catalogue";
import type { ShowcaseProject } from "@/types";
import LaunchCountdown from "./LaunchCountdown";
import styles from "./home-launches.module.css";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", weekday: "short", month: "short", day: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export async function loadLaunchPanel() {
  const [projects, summary] = await Promise.all([
    fetchApi<ShowcaseProject[]>("/showcase?limit=0", { revalidate: 30, timeoutMs: 2500 }),
    fetchApi<LaunchSummary>("/showcase/weekly/summary", { revalidate: 0, timeoutMs: 1500 }),
  ]);
  const now = Date.now();
  const schedule = summary && Date.parse(summary.next_launch_at) > now ? summary : launchSchedule(new Date(now));
  return { ...topLaunches(projects ?? []), available: projects != null, now, schedule };
}

export function LaunchQueueCard({ schedule, now, showJoin = false }: { schedule: LaunchSummary; now: number; showJoin?: boolean }) {
  const next = new Date(schedule.next_launch_at);
  return (
    <aside className={styles.queue} aria-label="Next app launch">
      <LaunchCountdown key={schedule.next_launch_at} next={schedule.next_launch_at} initialTime={now} />
      <time dateTime={schedule.next_launch_at}>{dateFormat.format(next)} · {timeFormat.format(next)} UTC</time>
      {(schedule.queued ?? 0) > 0 && <span className={styles.queued}>{schedule.queued} {schedule.queued === 1 ? "app" : "apps"} in queue</span>}
      {showJoin && <Link href="/launches/submit" prefetch={false}>Join launch queue <ArrowRight size={15} aria-hidden /></Link>}
    </aside>
  );
}

export function LaunchResults({ apps, week, available }: ReturnType<typeof topLaunches> & { available: boolean }) {
  const archive = week === "previous";
  return (
    <div className={styles.results}>
      <div className={styles.heading}>
        <h2 id="top-launches">Top launches</h2>
        {apps.length > 0 && (
          <span className={styles.period}>
            {archive ? <><History size={12} aria-hidden />{formatLaunchWeek(apps[0].releaseWeek ?? "")}</> : <><i aria-hidden />This week</>}
          </span>
        )}
        <Link href="/launches#leaderboard" prefetch={false} aria-label="View all launches">
          View all <ArrowRight size={14} aria-hidden />
        </Link>
      </div>
      {apps.length ? (
        <ol className={styles.ranking}>
          {apps.map((app, index) => {
            const votes = app.weekly_upvotes ?? app.upvotes ?? 0;
            return (
              <li key={app.id}>
                <Link href={`/launches/${encodeURIComponent(app.id)}`} prefetch={false}>
                  <LaunchRank className={styles.rank} place={app.boardRank ?? index + 1} />
                  <LaunchLogo project={app} size="row" />
                  <span className={styles.details}>
                    <strong>{app.title}</strong>
                    <span>{app.tagline?.trim() || app.description}</span>
                  </span>
                  <span className={styles.votes}>
                    <Triangle size={11} fill="currentColor" aria-hidden />
                    {votes.toLocaleString("en-US")}<span className="sr-only">{votes === 1 ? " upvote" : " upvotes"}</span>
                  </span>
                  <ArrowUpRight size={15} className={styles.arrow} aria-hidden />
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className={styles.empty}>
          <p>{available ? "Be the first to launch your app this week." : "Launch results are temporarily unavailable."}</p>
          <Link href="/launches">Visit the leaderboard <ArrowRight size={14} aria-hidden /></Link>
        </div>
      )}
    </div>
  );
}

export async function LaunchPanel() {
  const { now, schedule, ...results } = await loadLaunchPanel();
  return (
    <>
      <LaunchResults {...results} />
      <LaunchQueueCard schedule={schedule} now={now} showJoin />
    </>
  );
}

function LaunchSkeleton() {
  return (
    <div className={styles.skeleton} role="status">
      <span className="sr-only">Loading launches…</span>
      <div className={styles.results} aria-hidden>
        <div className={styles.heading}><i /></div>
        {[1, 2, 3].map(n => <div className={styles.placeholder} key={n} />)}
      </div>
      <div className={styles.queue} aria-hidden />
    </div>
  );
}

export default function HomeLaunches() {
  return (
    <section aria-labelledby="top-launches" className={styles.launches}>
      <Suspense fallback={<LaunchSkeleton />}>
        <LaunchPanel />
      </Suspense>
    </section>
  );
}
