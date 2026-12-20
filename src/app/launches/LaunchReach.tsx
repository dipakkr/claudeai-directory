"use client";

import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import styles from "./weekly.module.css";

export type ReachDays = 7 | 30;
type Metric = { range?: number; source?: string };
type ActivityKey = "page_views" | "visitors" | "listing_views" | "installs";
export type LaunchReachStats = {
  days?: number;
  updated_at?: string;
  tracking_since?: string | null;
  summary?: Partial<Record<ActivityKey, Metric>>;
  rows?: ({ date: string } & Partial<Record<ActivityKey, number>>)[];
};

function validCount(metric?: Metric) {
  const value = metric?.range;
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

/** Public site-wide events, not estimated impressions for a particular launch.
 * Do not show untracked traffic or data from the wrong period as a zero. */
export function launchReachMetrics(data: LaunchReachStats | undefined, days: ReachDays) {
  const summary = data?.days === days ? data.summary : undefined;
  const traffic = summary?.visitors?.source === "openpanel" || summary?.page_views?.source === "openpanel" || Boolean(data?.tracking_since);
  return [
    { key: "page_views", label: "Page views", value: traffic ? validCount(summary?.page_views) : undefined },
    { key: "visitors", label: "Visitors", value: traffic ? validCount(summary?.visitors) : undefined },
    { key: "listing_views", label: "Listing views", value: validCount(summary?.listing_views) },
    { key: "installs", label: "Install actions", value: validCount(summary?.installs) },
  ] as const;
}

function DailyTrend({ data, metric, days }: { data: LaunchReachStats; metric: ActivityKey; days: ReachDays }) {
  const id = useId();
  const { rows, updated_at } = data;
  if (!Array.isArray(rows) || rows.length !== days) return null;
  // The API totals include today. Comparing a partial day to yesterday creates a false dip.
  const complete = updated_at && rows.at(-1)?.date === updated_at.slice(0, 10) ? rows.slice(0, -1) : rows;
  const values = complete.map(row => row?.[metric]);
  if (!values.every((n): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0)) return null;
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  const points = values.map((v, i) => {
    const x = 2 + 76 * i / (values.length - 1);
    const y = span ? 20 - 16 * (v - min) / span : 12;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg className={styles.dailyTrend} viewBox="0 0 80 26" aria-hidden="true">
      <title>{`Daily ${metric === "installs" ? "install actions" : metric.replace("_", " ")} · ${complete[0].date} – ${complete.at(-1)?.date}`}</title>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`2,26 ${points} 78,26`} fill={`url(#${id})`} />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LaunchReach() {
  const [days, setDays] = useState<ReachDays>(7);
  // The same public Open Stats cache seeds the advertisement and audience UI.
  const query = useQuery({
    queryKey: ["stats", "open", days],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/launches/reach?days=${days}`, { signal });
      if (!response.ok) throw new Error("Activity statistics are unavailable.");
      return response.json() as Promise<LaunchReachStats>;
    },
    staleTime: 600_000,
    gcTime: 86_400_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const metrics = launchReachMetrics(query.data, days);
  const hasData = metrics.some(metric => metric.value !== undefined);
  const hasTraffic = metrics.slice(0, 2).some(metric => metric.value !== undefined);
  const status = query.isPending ? "Loading activity…"
    : !hasData ? "Activity data is temporarily unavailable."
    : !hasTraffic ? "Traffic data is not available for this period." : null;
  return (
    <section className={styles.reachCard} aria-labelledby="launch-reach-heading">
      <div className={styles.reachHeader}>
        <h2 id="launch-reach-heading">
          <Link className={styles.reachLink} href={days === 7 ? "/stats" : "/stats?range=30d"} prefetch={false} title="View Open Stats">
            Directory activity <ArrowUpRight size={15} aria-hidden />
          </Link>
        </h2>
        <div className={styles.reachRanges} role="group" aria-label="Activity date range">
          {([7, 30] as const).map(range => <button key={range} type="button" aria-label={`Last ${range} days`} aria-pressed={days === range} onClick={() => setDays(range)}>{range}D</button>)}
        </div>
      </div>
      <dl className={styles.reachMetrics} aria-label={`Site-wide · last ${days} days`} aria-live="polite" aria-busy={query.isPending}>
        {metrics.map(({ key, label, value }) => <div key={key}>
          <dt>{value !== undefined && query.data && <DailyTrend data={query.data} metric={key} days={days} />}{label}</dt>
          <dd>{value === undefined ? "—" : value.toLocaleString("en-US")}</dd>
        </div>)}
      </dl>
      {status && <p className={styles.reachStatus} role="status">{status}</p>}
      {query.isError && <button type="button" className={styles.reachRetry} onClick={() => void query.refetch()}>Retry</button>}
    </section>
  );
}
