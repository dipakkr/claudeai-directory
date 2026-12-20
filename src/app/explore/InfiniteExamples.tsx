"use client";

import { useEffect, useRef } from "react";
import ExampleCards, { type ExampleCard } from "./cards";
import type { parseFilters } from "./catalog-query";
import useInfiniteExamples from "./useInfiniteExamples";
import styles from "./builder.module.css";

type Props = { revision: string; initial: ExampleCard[]; page: number; pages: number; total: number; filters: ReturnType<typeof parseFilters> };

export default function InfiniteExamples({ initial, page, pages, total, filters, revision }: Props) {
  const { items, loading, error, hasMore, loadMore, restored, nextHref } = useInfiniteExamples(initial, page, pages, filters, revision);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!restored || !hasMore || loading || error || !sentinel.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) void loadMore();
    }, { rootMargin: "600px 0px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [restored, hasMore, loading, error, loadMore, items.length]);

  return <>
    <div id="explore-results" aria-busy={loading}>
      <ExampleCards items={items} savedOnly={filters.savedOnly} list={filters.list} offset={0} />
    </div>
    {!filters.savedOnly && <div ref={sentinel} className={styles.loadMore}>
      <p role="status" aria-live="polite" aria-atomic="true">
        {error ? "Couldn’t load more artifacts. Please try again." : loading ? "Loading more artifacts…" : hasMore ? `Showing ${items.length} of ${total} artifacts` : total === 1 ? "You’ve seen the only matching artifact." : `You’ve seen all ${total} artifacts.`}
      </p>
      {hasMore && <>
        <button type="button" aria-controls="explore-results" disabled={loading || !restored} onClick={() => void loadMore()}>
          {error ? "Try again" : loading ? "Loading…" : "Load more artifacts"}
        </button>
        <noscript><a href={nextHref} rel="next">More artifacts</a></noscript>
      </>}
    </div>}
  </>;
}
