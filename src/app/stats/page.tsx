import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";

import { RecentMembers } from "@/components/stats/RecentMembers";
import { Stat } from "@/components/stats/Stat";
import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import ResourceFrame from "@/components/directory/ResourceFrame";
import indexStyles from "@/components/directory/directory-index.module.css";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import { fetchApi } from "@/lib/api-server";
import { COMMUNITY_LABEL } from "@/lib/community-count";
import { shareMetadata } from "@/lib/seo";

const TITLE = "Open Stats: Claude AI Directory in Numbers";
const DESCRIPTION =
  "See the size of the Claude AI Directory community and track website registrations, traffic, launches and install activity.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/stats" },
  ...shareMetadata("/stats", TITLE, DESCRIPTION),
};

interface Row {
  date: string;
  visitors: number;
  page_views: number;
  listing_views: number;
  launch_views: number;
  installs: number;
  signups: number;
  members: number;
  launches: number;
  posts: number;
}

interface OpenStats {
  updated_at: string;
  days: number;
  tracking_since: string | null;
  summary: {
    /** `prev` is the same-length window before this one; `source` says where visitors come from. */
    visitors: { range: number; prev?: number; source?: string };
    page_views: { range: number; prev?: number; source?: string };
    listing_views: { range: number; prev?: number; all_time: number };
    installs: { range: number; prev?: number; all_time: number };
    members: { range: number; prev?: number; all_time: number };
    launches: { range: number; prev?: number; all_time: number };
    posts: { range: number; prev?: number; all_time: number };
    subscribers: { all_time: number };
    resources: { skills: number; mcp: number; agents: number; plugins: number };
  };
  rows: Row[];
  countries: { code: string; share: number }[];
}

const fmt = (n: number) => (n >= 10_000 ? `${(n / 1000).toFixed(1)}K` : n.toLocaleString("en-US"));
const shortDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const regionName = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};
const flag = (code: string) => String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));

function SectionLabel({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <h2 className="font-sans text-base font-semibold tracking-tight text-foreground">{children}</h2>
      {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
    </div>
  );
}

/** Server-rendered bar chart: one bar per day; days with no counter yet are dashed. */
function Bars({ rows, value, from }: { rows: Row[]; value: (r: Row) => number; from?: string | null }) {
  const max = Math.max(1, ...rows.map(value));
  const ticks = [0, 7, 14, 21, rows.length - 1].filter((i) => i < rows.length);
  return (
    <div>
      <div className="flex h-36 items-end gap-[3px]">
        {rows.map((r) => {
          const v = value(r);
          const untracked = from !== undefined && (!from || r.date < from);
          return (
            <div key={r.date} className="group relative flex h-full flex-1 items-end" title={`${shortDate(r.date)}: ${untracked ? "not counted yet" : v.toLocaleString("en-US")}`}>
              {untracked ? (
                <div className="h-1/4 w-full rounded-[2px] border border-dashed border-border" />
              ) : (
                <div className="w-full rounded-[2px] bg-primary/85 transition-colors group-hover:bg-primary" style={{ height: `${Math.max(v ? 3 : 1, (v / max) * 100)}%` }} />
              )}
            </div>
          );
        })}
      </div>
      <div className="relative mt-2 h-4 font-mono text-[10px] text-muted-foreground">
        {ticks.map((i) => (
          <span key={i} className="absolute whitespace-nowrap -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${(i / (rows.length - 1)) * 100}%` }}>
            {shortDate(rows[i].date)}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Cumulative website registrations from the daily snapshots. */
function Area({ rows }: { rows: Row[] }) {
  if (rows.length < 2) return <p className="text-sm text-muted-foreground">Registration history is unavailable.</p>;
  const values = rows.map((r) => r.members);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const w = 600;
  const h = 144;
  const points = values.map((v, i) => [(i / (values.length - 1)) * w, h - 8 - ((v - min) / span) * (h - 24)] as const);
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <div>
      <div className="relative">
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-36 w-full" aria-hidden>
          <defs>
            <linearGradient id="members-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity="0.35" />
              <stop offset="1" stopColor="hsl(var(--primary))" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${w},${h} L0,${h} Z`} fill="url(#members-fill)" />
          <path d={line} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute left-0 top-0 font-mono text-[10px] text-muted-foreground">{max.toLocaleString("en-US")}</span>
        <span className="absolute bottom-1 left-0 font-mono text-[10px] text-muted-foreground">{min.toLocaleString("en-US")}</span>
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>{shortDate(rows[0].date)}</span>
        <span>{shortDate(rows[rows.length - 1].date)}</span>
      </div>
    </div>
  );
}

function Chart({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <SectionLabel aside={aside}>{title}</SectionLabel>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Public, read-only OpenPanel dashboard for the site: real-time visitors, pages and sources. */
const LIVE_ANALYTICS_URL = "https://analytics.tooljunction.io/share/overview/iwlGOl";

function LiveAnalytics() {
  return (
    <section id="live" className="mt-12 scroll-mt-24">
      <SectionLabel aside="Public dashboard, updates in real time">Live traffic</SectionLabel>
      <div className="mt-4 overflow-hidden rounded-[6px] border border-border bg-card">
        {/* Cross-origin, so its header (OpenPanel's own nav links) can't be styled away:
            shift the frame up by the header's height (68px) and let the box clip it. */}
        <iframe
          src={LIVE_ANALYTICS_URL}
          title="Live traffic for Claude AI Directory"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="-mt-[68px] block h-[788px] w-full md:h-[968px]"
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Nothing hidden: this is the same analytics dashboard we use, shared read-only.{" "}
        <a href={LIVE_ANALYTICS_URL} target="_blank" rel="noopener noreferrer" className="text-foreground underline-offset-4 hover:underline">
          Open it full screen
        </a>
      </p>
    </section>
  );
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  // Last 7 days by default; ?range=30d for the month.
  const days = (await searchParams).range === "30d" ? 30 : 7;
  const data = await fetchApi<OpenStats>(`/stats/open?days=${days}`, { revalidate: 600 });

  return (
    <ResourceFrame>
      <main className={directoryLayoutEnabled ? indexStyles.index : "min-w-0 flex-1"}>
        <div className={directoryLayoutEnabled ? "@container mx-auto max-w-[1080px]" : "@container mx-auto max-w-[920px] px-4 pb-20 pt-8 md:px-8"}>
          {!directoryLayoutEnabled && (
            <>
              <PageBreadcrumb items={[{ label: "Stats" }]} />
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-primary">Open stats</p>
            </>
          )}
          <h1 className={directoryLayoutEnabled ? indexStyles.title : "mt-3 font-sans text-3xl font-semibold tracking-tight text-foreground md:text-[40px] md:leading-[1.1]"}>Claude AI Directory in numbers</h1>
          <p className={directoryLayoutEnabled ? indexStyles.description : "mt-3 max-w-[64ch] text-[15px] leading-6 text-muted-foreground"}>
            We update website stats every 10 minutes. We count visits without cookies and exclude bots and automated browsers.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium @min-[400px]:text-sm">
            <Link href="/launches/submit" className="inline-flex h-9 items-center rounded-[6px] bg-primary px-2.5 text-primary-foreground hover:opacity-90 @min-[400px]:px-4">
              Launch your app
            </Link>
            <Link href="/?advertise=1" className="inline-flex h-9 items-center rounded-[6px] border border-border px-2.5 text-foreground hover:bg-card @min-[400px]:px-4">
              Advertise
            </Link>
            <a href="#live" className="inline-flex h-9 items-center gap-1.5 rounded-[6px] px-1 text-muted-foreground hover:text-foreground @min-[400px]:px-3">
              <span className="h-2 w-2 rounded-full bg-green-500 motion-safe:animate-pulse" aria-hidden="true" />
              Live traffic
            </a>
          </div>

          {!directoryLayoutEnabled && <LiveAnalytics />}

          {!data ? (
            <>
              <Community />
              <p className="mt-6 rounded-[6px] border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Website stats are temporarily unavailable. Try again in a minute.</p>
            </>
          ) : (
            <Body data={data} />
          )}
          {directoryLayoutEnabled && <LiveAnalytics />}
        </div>
      </main>
    </ResourceFrame>
  );
}

/** 7d / 30d: plain links, so each range is its own server-rendered view. */
function RangeSwitch({ days }: { days: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-[6px] bg-foreground/[0.06] p-0.5 text-xs font-medium">
      {[7, 30].map((d) => (
        <Link
          key={d}
          href={d === 7 ? "/stats" : "/stats?range=30d"}
          scroll={false}
          aria-current={days === d ? "true" : undefined}
          className={`rounded-[4px] px-3 py-1.5 transition-colors ${days === d ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          {d} days
        </Link>
      ))}
    </span>
  );
}

function Community({ rows }: { rows?: Row[] }) {
  const latest = rows?.at(-1);
  return (
    <section aria-label="Community" className="mt-4 rounded-[8px] border border-border bg-card p-3 @min-[420px]:p-4">
      <SectionLabel aside={
        <Link href="/members" prefetch={false} className="inline-flex items-center gap-1 font-medium hover:text-foreground">
          Browse public profiles <ArrowRight size={14} aria-hidden />
        </Link>
      }>
        {COMMUNITY_LABEL}
      </SectionLabel>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">This community estimate includes offline members. Website signups count registered accounts only.</p>
      {latest && (
        <p title="UTC calendar day" className="mt-1 text-xs leading-5 text-muted-foreground">
          {fmt(latest.signups)} {latest.signups === 1 ? "person" : "people"} signed up on the website {latest.date === new Date().toISOString().slice(0, 10) ? "today" : `on ${shortDate(latest.date)}`}.
        </p>
      )}
      {rows && <Suspense fallback={<div className="mt-3 h-24 @min-[780px]:h-10" aria-hidden />}>
        <RecentMembers since={rows[0]?.date} />
      </Suspense>}
    </section>
  );
}

function Body({ data }: { data: OpenStats }) {
  const { summary: s, rows, tracking_since: since } = data;
  const counting = since ? `counted since ${shortDate(since)}` : "counting starts today";
  // OpenPanel numbers exist from day one; our own counter only from `since`.
  const hasTraffic = s.visitors.source === "openpanel" || Boolean(since);
  const prevLabel = (prev?: number) => (prev !== undefined ? `${fmt(prev)} in prior ${data.days} days` : counting);
  const listings = s.resources.skills + s.resources.mcp + s.resources.agents + s.resources.plugins;

  return (
    <>
      <div className="mt-8">
        <SectionLabel aside={<RangeSwitch days={data.days} />}>Overview</SectionLabel>
        <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-border bg-border @min-[780px]:grid-cols-4">
          <Stat label="Visitors" value={hasTraffic ? fmt(s.visitors.range) : "-"} sub={hasTraffic ? prevLabel(s.visitors.prev) : counting} now={hasTraffic ? s.visitors.range : undefined} prev={s.visitors.prev} />
          <Stat label="Page views" value={hasTraffic ? fmt(s.page_views.range) : "-"} sub={hasTraffic ? prevLabel(s.page_views.prev) : counting} now={hasTraffic ? s.page_views.range : undefined} prev={s.page_views.prev} />
          <Stat label="Listing views" value={fmt(s.listing_views.range)} sub={`${fmt(s.listing_views.all_time)} all time`} now={s.listing_views.range} prev={s.listing_views.prev} />
          <Stat label="Install actions" value={fmt(s.installs.range)} sub={`${fmt(s.installs.all_time)} all time`} now={s.installs.range} prev={s.installs.prev} />
          <Stat label="Website signups" value={`+${fmt(s.members.range)}`} sub={`${fmt(s.members.all_time)} all time`} now={s.members.range} prev={s.members.prev} />
          <Stat label="Apps launched" value={fmt(s.launches.range)} sub={`${fmt(s.launches.all_time)} all time`} now={s.launches.range} prev={s.launches.prev} />
          <Stat label="Posts and comments" value={fmt(s.posts.range)} sub={`${fmt(s.posts.all_time)} all time`} now={s.posts.range} prev={s.posts.prev} />
          <Stat label="Listings" value={fmt(listings)} sub={`${s.resources.mcp} MCP · ${s.resources.plugins} plugins`} />
        </div>
      </div>

      <Community rows={rows} />

      <div className="mt-10 grid gap-9 @min-[740px]:grid-cols-2">
        <Chart title="Listing and launch views" aside={`${fmt(s.listing_views.range)} in ${data.days} days`}>
          <Bars rows={rows} value={(r) => r.listing_views + r.launch_views} />
        </Chart>
        <Chart title="Install actions per day" aside={`${fmt(s.installs.range)} in ${data.days} days`}>
          <Bars rows={rows} value={(r) => r.installs} />
        </Chart>
        <Chart title="Registered members" aside={`+${fmt(s.members.range)} website ${s.members.range === 1 ? "registration" : "registrations"} in ${data.days} days`}>
          <Area rows={rows} />
        </Chart>
        <Chart title="Posts and comments per day" aside={`${fmt(s.posts.range)} in ${data.days} days`}>
          <Bars rows={rows} value={(r) => r.posts} />
        </Chart>
      </div>

      <div className="mt-10 grid gap-9 @min-[740px]:grid-cols-2">
        <section>
          <SectionLabel aside={`share of visitors, ${data.days} days`}>Countries</SectionLabel>
          {data.countries.length ? (
            <ul className="mt-4 space-y-1">
              {data.countries.map((c) => (
                <li key={c.code} className="relative flex items-center justify-between overflow-hidden rounded-[4px] px-2 py-1.5 text-sm">
                  <span className="absolute inset-y-0 left-0 bg-card" style={{ width: `${Math.max(4, c.share * 100)}%` }} />
                  <span className="relative text-foreground">
                    {flag(c.code)} {regionName(c.code)}
                  </span>
                  <span className="relative font-mono text-xs tabular-nums text-muted-foreground">{(c.share * 100).toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Country shares appear once the visit counter has a few days of data.</p>
          )}
        </section>

        <section>
          <SectionLabel>What you get</SectionLabel>
          <div className="mt-4 space-y-3">
            <Link href="/launches/submit" className="group block rounded-[6px] border border-border bg-card p-4 hover:border-[var(--cad-line-hover)]">
              <span className="block text-sm font-semibold text-foreground">Launch your app</span>
              <span className="mt-1 block text-[13px] leading-6 text-muted-foreground">
                Share your app with our community of {COMMUNITY_LABEL}. New launches go live every Wednesday at 00:00 UTC.
                The top three each week earn a permanent dofollow link.
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-primary">
                Launch your app <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
            <Link href="/?advertise=1" className="group block rounded-[6px] border border-border bg-card p-4 hover:border-[var(--cad-line-hover)]">
              <span className="block text-sm font-semibold text-foreground">Advertise</span>
              <span className="mt-1 block text-[13px] leading-6 text-muted-foreground">
                Rotating sponsor cards next to {fmt(listings)} Skills, MCP servers, Agents and Plugins. $40 for seven days, starting after admin approval. No automatic renewal.
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-primary">
                See ad spots <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </section>
      </div>

      <p className="mt-12 font-mono text-[11px] leading-5 text-muted-foreground">
        Visitors are unique per day, from a keyed hash of the IP address that is never stored; there are no cookies. Site-wide visit counting started
        {since ? ` on ${shortDate(since)}` : " today"}, and dashed bars are days before that. Listing views are opens of a Skill, MCP, Agent, Plugin or launch page.
        Install actions are copies of an install command or clicks on an install button, not confirmed installs. Updated{" "}
        {new Date(data.updated_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC.
      </p>
    </>
  );
}
