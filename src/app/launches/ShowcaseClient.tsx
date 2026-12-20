"use client";

import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { topicSlug } from "@/lib/launch-options";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import WeeklyBoard from "./WeeklyBoard";
import LaunchReach from "./LaunchReach";
import styles from "./weekly.module.css";
import { formatLaunchWeek, launchFeedGroups, previousLaunchWeek, type LaunchSummary } from "@/lib/launch-weeks";
import { LaunchListRow } from "@/components/launches/LaunchListRow";
import { LaunchVoteButton } from "@/components/launches/LaunchVoteButton";
import {
  ArrowBigUp,
  ArrowUpRight,
  CalendarDays,
  Rocket,
  Search,
  X,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import indexStyles from "@/components/directory/directory-index.module.css";
import { Button } from "@/components/ui/button";
import LaunchSidebar from "@/components/launches/LaunchSidebar";
import { useDebounce } from "@/hooks/use-debounce";
import { ApiError } from "@/lib/api";
import type { LaunchCatalogueFilters, LaunchCataloguePage, LaunchFilter } from "@/lib/server/launch-catalogue";
import type { ShowcaseProject } from "@/types";

function setFilters(params: URLSearchParams, search: string, filter: LaunchFilter, topic: string) {
  if (search) params.set("search", search);
  else params.delete("search");
  if (filter !== "all") params.set("filter", filter);
  else params.delete("filter");
  if (topic) params.set("topic", topicSlug(topic));
  else params.delete("topic");
}

const preparationResources = [
  {
    title: "Startup Launch", kind: "Website template", href: "/web-design/startup-launch",
    preview: "/design-previews/templates/startup-launch.webp",
  },
  {
    title: "Product Demo Film", kind: "Video skill", href: "/skills/motion-product-demo?example=motion-product-demo-01",
    preview: "/studio/media/90cc2a96cd6004c901de/480.webp",
  },
  {
    title: "Product Interface OG", kind: "Link preview skill", href: "/skills/product-interface-og?example=product-interface-og-01",
    preview: "/studio/media/9d3d098dded922956381/480.webp",
  },
];

function LaunchPreparation() {
  return (
    <aside className={styles.preparation} aria-labelledby="launch-preparation">
      <h2 id="launch-preparation">Prepare your launch</h2>
      <ul>
        {preparationResources.map(({ title, kind, href, preview }) => (
          <li key={href}>
            <Link href={href} prefetch={false}>
              <Image src={preview} alt="" width={480} height={270} unoptimized />
              <span><strong>{title}</strong><small>{kind}</small></span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function LaunchRow({ project, rank, compact }: { project: ShowcaseProject; rank: number; compact: boolean }) {
  return (
    <LaunchListRow
      project={project}
      rank={rank}
      surface="launches_list"
      right={project.weekly_rank ? project.weekly_upvotes != null && (
        <span className={styles.finalVotes} title="Votes at weekly close">
          <ArrowBigUp size={17} aria-hidden /> {project.weekly_upvotes}<span className="sr-only"> weekly upvotes</span>
        </span>
      ) : <LaunchVoteButton project={project} placement="launches_list" />}
      compact={compact}
    />
  );
}

export default function ShowcaseClient({
  initialData,
  summary,
  initialFilters,
  builderPreview = false,
}: {
  initialData: LaunchCataloguePage | null;
  summary: LaunchSummary;
  initialFilters: LaunchCatalogueFilters;
  builderPreview?: boolean;
}) {
  const router = useRouter();
  const week = initialFilters.week || "all";
  useEffect(() => {
    // Re-read the server's decision when a visitor leaves this page open across a release.
    const delay = Date.parse(summary.next_launch_at) - Date.now();
    if (delay < 0) return;
    const timer = window.setTimeout(() => router.refresh(), delay + 62_000);
    return () => window.clearTimeout(timer);
  }, [router, summary.next_launch_at]);
  const [selection, setSelection] = useState({ initial: initialFilters, ...initialFilters });
  // Re-entering the same week from a link can change the URL without remounting the board.
  if (selection.initial !== initialFilters) setSelection({ initial: initialFilters, ...initialFilters });
  const { filter: activeFilter, topic, search: query } = selection;
  const debouncedQuery = useDebounce(query.trim(), 250);
  const search = query.trim() ? debouncedQuery : "";
  useEffect(() => {
    const url = new URL(window.location.href);
    setFilters(url.searchParams, search, activeFilter, topic);
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [search, activeFilter, topic]);

  const isInitialFilter = search === initialFilters.search && activeFilter === initialFilters.filter && topic === initialFilters.topic;
  const {
    data, error, isPending, isFetching, isFetchingNextPage, isFetchNextPageError, hasNextPage, fetchNextPage, refetch,
  } = useInfiniteQuery({
    queryKey: ["showcase", "catalogue", week, summary.current_week, search, activeFilter, topic],
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams();
      params.set("week", week);
      setFilters(params, search, activeFilter, topic);
      if (pageParam) params.set("cursor", pageParam);
      const response = await fetch(`/api/launches/catalogue?${params}`, { signal });
      if (!response.ok) throw new ApiError(response.status, null);
      return response.json() as Promise<LaunchCataloguePage>;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    initialData: initialData && isInitialFilter ? { pages: [initialData], pageParams: [null] } : undefined,
    staleTime: 30_000,
    retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status === 409),
  });

  const firstPage = data?.pages[0] ?? initialData;
  const board = firstPage?.board;
  const current = board && board.selected === board.current;
  const filters = firstPage?.filters ?? [];
  const topics = firstPage?.topics ?? [];
  const currentWeek = board?.current ?? summary.current_week;
  const lastWeek = previousLaunchWeek(currentWeek);
  const hasFilters = Boolean(query.trim() || activeFilter !== "all" || topic);
  const isFullFeed = week === "all" && !hasFilters;
  // Scroll through all weeks, merging cursor pages without repeating headings.
  const groups = launchFeedGroups((data?.pages ?? []).flatMap(page => page.items), currentWeek,
    data?.pages[0]?.weekCounts, builderPreview && isFullFeed);
  const rankingChanged = isFetchNextPageError && error instanceof ApiError && error.status === 409;
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasNextPage || isFetching || isFetchNextPageError || !sentinel.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) void fetchNextPage({ cancelRefetch: false });
    }, { rootMargin: "500px 0px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  const total = query.trim() === search ? data?.pages[0]?.total : undefined;
  const clearFilters = () => {
    setSelection({ ...selection, search: "", filter: "all", topic: "" });
  };
  function weekHref(value: string) {
    const params = new URLSearchParams();
    if (value !== "all") params.set("week", value);
    setFilters(params, query.trim(), activeFilter, topic);
    return `/launches${params.size ? "?" + params : ""}#leaderboard`;
  }

  const listing = (
    <main data-index="launches" className={builderPreview ? `${indexStyles.index} ${styles.discovery}` : "mx-auto grid w-full max-w-[1180px] flex-1 gap-10 px-4 pb-16 pt-10 md:px-8 md:pt-14 lg:grid-cols-[minmax(0,1fr)_272px] lg:gap-12"}>
      <div className="min-w-0">
        {!builderPreview && <section className={styles.header}>
          <WeeklyBoard board={board} summary={summary} hasHero={builderPreview} weekHref={weekHref} />

          <div className={`${indexStyles.toolbar} ${styles.toolbar}`} role="group" aria-label="Filter launches">
            <label className={indexStyles.search}>
              <Search aria-hidden className={indexStyles.searchIcon} />
              <input
                type="search"
                aria-label="Search launches"
                value={query}
                onChange={(event) => setSelection({ ...selection, search: event.target.value })}
                placeholder="Search launches"
                maxLength={200}
              />
            </label>
            {filters.length > 1 && (
              <select
                className={indexStyles.select}
                aria-label="Launch type"
                value={activeFilter}
                data-active={activeFilter !== "all"}
                onChange={(event) => setSelection({ ...selection, filter: event.target.value as LaunchFilter })}
              >
                {filters.map(({ id, label, count }) => (
                  <option key={id} value={id}>{id === "all" ? "All types" : label} ({count})</option>
                ))}
              </select>
            )}
            {topics.length > 0 && (
              <select
                className={indexStyles.select}
                aria-label="Launch topic"
                value={topic}
                data-active={Boolean(topic)}
                onChange={(event) => setSelection({ ...selection, topic: event.target.value })}
              >
                <option value="">All topics ({filters.find(({ id }) => id === "all")?.count})</option>
                {topics.map(({ name, count }) => <option key={name} value={name}>{name} ({count})</option>)}
              </select>
            )}
          </div>

          {hasFilters && (
            <div className={styles.results}>
              <span role="status">
                {total != null ? `${total} ${total === 1 ? "launch" : "launches"}` : isPending || query.trim() !== search ? "Searching…" : ""}
              </span>
              <button type="button" onClick={clearFilters}><X size={14} aria-hidden /> Clear filters</button>
            </div>
          )}
        </section>}

        <section id={builderPreview ? "leaderboard" : undefined} tabIndex={builderPreview ? -1 : undefined}
          className={builderPreview ? styles.feed : undefined} aria-label="Launch listings" aria-busy={isFetching}>
          {builderPreview && !isFullFeed && <div className={styles.feedSelection}>
            <span>{hasFilters ? "Filtered launches" : "Selected week"}</span>
            <Link href="/launches#leaderboard" prefetch={false}>View all launches</Link>
          </div>}
          {groups.size > 0 ? Array.from(groups, ([releaseWeek, projects]) => {
            const count = firstPage?.weekCounts?.[releaseWeek] ?? projects.length;
            const heading = releaseWeek === currentWeek
              ? builderPreview ? "This week" : "This Week Launches"
              : builderPreview && releaseWeek === lastWeek ? "Last week"
              : releaseWeek ? formatLaunchWeek(releaseWeek) : "Earlier launches";
            const recent = builderPreview && (releaseWeek === currentWeek || releaseWeek === lastWeek);
            return (
              <section key={releaseWeek} className={styles.week} aria-label={heading}>
                <div className={`${styles.weekHeading} ${builderPreview ? styles.feedWeekHeading : ""}`}>
                  <CalendarDays size={17} aria-hidden />
                  <h2>
                    {!builderPreview && releaseWeek && releaseWeek !== board?.selected ? (
                      <Link href={weekHref(releaseWeek)} prefetch={false}>{heading} <ArrowUpRight size={15} aria-hidden /></Link>
                    ) : <>{heading}{recent && <small>{formatLaunchWeek(releaseWeek)}</small>}</>}
                  </h2>
                  <span>{count} {count === 1 ? "launch" : "launches"}</span>
                </div>
                {projects.length === 0 && <p className={styles.emptyWeek}>No launches {releaseWeek === currentWeek ? "yet this week" : "last week"}.</p>}
                {projects.some(project => !project.launch_week) && <p className={styles.archiveNote}>Outside the weekly competition, more upvotes rank higher. Ties favor verified badges, then earlier listings.</p>}
                {projects.length > 0 && <ol className={builderPreview ? indexStyles.list : undefined}>
                  {projects.map((project, index) => (
                    <LaunchRow key={project.id} project={project} rank={project.boardRank ?? index + 1} compact={builderPreview} />
                  ))}
                </ol>}
              </section>
            );
          }) : isPending ? (
              <p role="status" className={builderPreview ? indexStyles.empty : "py-10 text-center text-sm text-muted-foreground"}>Loading launches…</p>
          ) : !data ? (
              <div className={builderPreview ? indexStyles.empty : "flex flex-col items-center gap-3 py-10 text-sm text-muted-foreground"}>
                <p role="status" className={builderPreview ? indexStyles.emptyLead : undefined}>Couldn’t load launches.</p>
                <Button className={builderPreview ? indexStyles.action : undefined} variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>Try again</Button>
              </div>
          ) : current && !hasFilters ? (
              <div className={builderPreview ? indexStyles.empty : "py-8 text-sm text-muted-foreground"}>
                <p className={builderPreview ? indexStyles.emptyLead : undefined}>No launches this week.</p>
                <p>Join the queue for Wednesday or browse the previous launches.</p>
                <Link href={weekHref("previous")} className={builderPreview ? indexStyles.action : "underline"}>View previous launches</Link>
              </div>
          ) : builderPreview ? (
              <div className={indexStyles.empty}>
                <p className={indexStyles.emptyLead}>{hasFilters ? "No launches match your filters" : "No launches to display"}</p>
                {!hasFilters && (
                  <Link href="/launches/submit" className={indexStyles.action}>Submit a launch</Link>
                )}
              </div>
          ) : (
              <div className="px-4 py-16 text-center md:px-6">
                <Rocket className="mx-auto h-10 w-10 text-muted-foreground/35" />
                <p className="mt-4 text-base font-medium text-foreground">No launches found</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Try another search or submit the first launch for this category.
                </p>
                <Button className="mt-5" asChild>
                  <Link href="/launches/submit">Submit launch</Link>
                </Button>
              </div>
          )}
          {hasNextPage && (
            <div ref={sentinel} className={builderPreview ? indexStyles.more : "flex flex-col items-center gap-3 pt-5 text-sm text-muted-foreground"}>
              <span role="status">
                {rankingChanged ? "The launch ranking changed." : isFetchNextPageError ? "Couldn’t load more launches." : isFetchingNextPage ? "Loading more launches…" : ""}
              </span>
              <Button
                className={builderPreview ? indexStyles.action : undefined}
                variant="outline"
                size="sm"
                disabled={isFetching}
                onClick={() => void (rankingChanged ? refetch() : fetchNextPage({ cancelRefetch: false }))}
              >
                {rankingChanged ? "Refresh launches" : isFetchNextPageError ? "Try again" : isFetchingNextPage ? "Loading…" : "Load more launches"}
              </Button>
            </div>
          )}
        </section>
      </div>
      {builderPreview ? <div className={styles.launchAside}><LaunchReach /><LaunchPreparation /></div> : <LaunchSidebar />}
    </main>
  );

  if (builderPreview) return listing;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      {listing}
      <Footer />
    </div>
  );
}
