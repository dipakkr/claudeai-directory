"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Pulse } from "@/components/home/HomePulse";
import { ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type TrafficRange = 1 | 7 | 30;
type TrafficWindow = {
  days: number;
  updated_at: string;
  tracking_since: string | null;
  summary: {
    visitors: { range: number; source?: string };
    page_views: { range: number; source?: string };
  };
};

/** Shares the homepage's rolling 24-hour visitor total. */
export function OnlineChip({ triggerLabel }: { triggerLabel?: string } = {}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<TrafficRange>(1);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, []);
  const { data, isError } = useQuery({
    queryKey: ["stats", "pulse"],
    queryFn: () => api.get<Pulse>("/stats/pulse"),
    staleTime: 60_000,
    refetchInterval: 60_000,
    retry: 1,
  });
  const count = data?.stats.visitors_24h;
  const traffic = useQuery({
    queryKey: ["stats", "open", range],
    queryFn: () => api.get<TrafficWindow>("/stats/open", { days: range }),
    enabled: open && range !== 1,
    staleTime: 600_000,
    refetchInterval: open && range !== 1 ? 600_000 : false,
    retry: 1,
  });
  const rangeData = traffic.data?.days === range ? traffic.data : undefined;
  const hasTraffic = rangeData && (rangeData.summary.visitors.source === "openpanel" || rangeData.tracking_since);
  const period = range === 1 ? "Last 24 hours" : `Last ${range} days`;
  const visitors = range === 1 ? count : hasTraffic ? rangeData.summary.visitors.range : undefined;
  const pageViews = range === 1 ? data?.stats.page_views_24h : hasTraffic ? rangeData.summary.page_views.range : undefined;
  const generatedAt = Date.parse(data?.generated_at ?? "");
  const available = !isError && typeof count === "number" && Number.isSafeInteger(count) && count >= 0
    && now !== null && Number.isFinite(generatedAt) && now - generatedAt < 720_000;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
    {triggerLabel ? <DialogTrigger asChild>
      <button type="button">{triggerLabel} <ArrowUpRight size={13} aria-hidden="true" /></button>
    </DialogTrigger> : <div className="flex h-6 shrink-0 items-center">
      {(available || (open && typeof count === "number")) && (
        <DialogTrigger asChild><button
          type="button"
          title="Visitors in the last 24 hours. Open traffic summary."
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-1 text-[10px] font-medium leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${count > 0
            ? "border-emerald-600/20 bg-emerald-500/[0.06] text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
            : "border-border text-muted-foreground hover:bg-muted"}`}
        >
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${count > 0 ? "bg-emerald-500" : "bg-muted-foreground/50"}`} />
          <span>{count.toLocaleString("en-US")} visitors today</span>
        </button></DialogTrigger>
      )}
    </div>}
    <DialogContent className="max-h-[90dvh] w-[calc(100%_-_32px)] gap-0 overflow-y-auto rounded-xl p-5 sm:max-w-[620px] sm:p-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pr-8">
        <DialogTitle className="font-sans text-base font-medium tracking-normal">Traffic overview</DialogTitle>
        {available && typeof data?.stats.live_now === "number" && <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{data.stats.live_now} online now</span>}
        <DialogDescription className="sr-only">Choose a period for visitors and page views. Launches and install actions show all-time totals.</DialogDescription>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div role="group" aria-label="Traffic period" className="inline-flex rounded-lg border border-border p-1">
          {([{ value: 1, label: "24H" }, { value: 7, label: "7D" }, { value: 30, label: "30 Days" }] as const).map(option => (
            <button key={option.value} type="button" aria-pressed={range === option.value} onClick={() => setRange(option.value)} className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${range === option.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
              {option.label}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-muted-foreground">Visitors &amp; page views</span>
      </div>
      {!data && <p role="status" className="my-6 text-sm text-muted-foreground">{isError ? "Traffic is unavailable. Please try again later." : "Loading traffic…"}</p>}
      {data && <>
        <dl aria-busy={range !== 1 && traffic.isFetching} className="my-6 grid grid-cols-2 gap-y-6 sm:grid-cols-4">
          {[
            { label: "Visitors", value: visitors, period },
            { label: "Page views", value: pageViews, period },
            { label: "Apps launched", value: data.stats.launches.total, period: "All time", change: data.stats.launches.week > 0 ? `+${data.stats.launches.week} this week` : undefined },
            { label: "Install actions", value: data.stats.installs.total, period: "All time", change: data.stats.installs.today > 0 ? `+${data.stats.installs.today} today` : undefined },
          ].map((metric, index) => <div key={metric.label} className={`min-w-0 px-4 first:pl-0 sm:px-5 ${index % 2 === 1 ? "border-l border-border" : "pl-0 sm:border-l sm:border-border sm:pl-5 sm:first:border-0"}`}>
            <dt className="text-[11px] text-muted-foreground">{metric.label}</dt>
            <dd className="mt-2 text-[26px] font-medium leading-tight tracking-tight tabular-nums">{typeof metric.value === "number" ? metric.value.toLocaleString("en-US") : "—"}</dd>
            <dd className="mt-1 text-[10px] text-muted-foreground">{metric.period}</dd>
            {metric.change && <dd className="mt-2 text-[10px] text-emerald-700 dark:text-emerald-400">{metric.change}</dd>}
          </div>)}
        </dl>
        {range !== 1 && <p role="status" className="mb-4 text-[11px] text-muted-foreground">
          {traffic.isPending ? "Loading traffic…" : traffic.isError ? (hasTraffic ? "Showing the last available traffic snapshot." : "Traffic is unavailable. Please try again.") : !hasTraffic ? "Traffic for this period is not available yet." : ""}
          {traffic.isError && <button type="button" onClick={() => traffic.refetch()} className="ml-2 underline">Retry</button>}
        </p>}
        {!available && <p className="mb-4 text-[11px] text-muted-foreground">Showing the last available snapshot.</p>}
      </>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-[11px]">
        <Link href={range === 30 ? "/stats?range=30d" : "/stats"} onClick={() => setOpen(false)} className="inline-flex items-center gap-1.5 hover:underline">View full stats <ArrowUpRight size={13} aria-hidden="true" /></Link>
      </div>
    </DialogContent>
    </Dialog>
  );
}
