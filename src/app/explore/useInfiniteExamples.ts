"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { exampleHref, type parseFilters } from "./catalog-query";
import type { ExampleCard } from "./cards";

type Progress = { items: ExampleCard[]; page: number };
type Snapshot = Progress & { key: string; revision: string; id: string; scrollY: number };

// The Skills catalogue pattern: lock concurrent triggers, abort on replacement,
// validate each server batch, deduplicate, and pause automatic loading on failure.
export default function useInfiniteExamples(initial: ExampleCard[], page: number, pages: number, filters: ReturnType<typeof parseFilters>, revision: string) {
  const [progress, setProgress] = useState<Progress>({ items: initial, page });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [restored, setRestored] = useState(false);
  const request = useRef<AbortController | null>(null);
  const completedPage = useRef(page);
  const entryId = useRef("");
  const key = exampleHref(filters, page);
  const restoreY = useRef<number | null>(null);
  const hasMore = progress.page < pages;

  useLayoutEffect(() => {
    const saved = window.history.state?.cadExplore as Snapshot | undefined;
    if (saved?.key === key && saved.revision === revision && saved.page >= page && saved.page <= pages && Array.isArray(saved.items) && saved.items.length) {
      entryId.current = saved.id;
      completedPage.current = saved.page;
      restoreY.current = saved.scrollY;
      // Restore only this history entry, after hydration. Never share filter caches.
      setProgress({ items: saved.items, page: saved.page });
    } else {
      entryId.current = window.crypto.randomUUID();
      try {
        window.history.replaceState({ ...window.history.state, cadExplore: { key, revision, id: entryId.current } }, "");
      } catch { /* Browsing still works if history storage is unavailable. */ }
    }
    setRestored(true);
  }, [key, page, pages, revision]);

  useLayoutEffect(() => {
    if (!restored || restoreY.current === null) return;
    const y = restoreY.current;
    restoreY.current = null;
    const frame = requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [progress, restored]);

  useEffect(() => {
    if (!restored) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function save() {
      if (window.history.state?.cadExplore?.id !== entryId.current) return;
      try {
        const snapshot: Snapshot = { ...progress, key, revision, id: entryId.current, scrollY: window.scrollY };
        window.history.replaceState({ ...window.history.state, cadExplore: snapshot }, "");
      } catch { /* History quotas must not break browsing. */ }
    }
    function onScroll() {
      clearTimeout(timer);
      timer = setTimeout(save, 100);
    }
    save();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    // Capture the exact position before Next navigates to a card or filter.
    document.addEventListener("click", save, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("click", save, true);
    };
  }, [progress, key, revision, restored]);

  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || !restored || completedPage.current >= pages || request.current) return;
    const nextPage = completedPage.current + 1;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(false);
    try {
      const href = exampleHref(filters, nextPage);
      const response = await fetch(`/api/explore/catalogue${href.slice("/explore".length)}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Catalogue request failed");
      const data = await response.json() as Progress;
      if (data.page !== nextPage || !Array.isArray(data.items) || !data.items.length) throw new Error("Unexpected catalogue page");
      if (controller.signal.aborted) return;
      completedPage.current = nextPage;
      setProgress(previous => {
        const seen = new Set(previous.items.map(item => item.slug));
        return { page: nextPage, items: [...previous.items, ...data.items.filter(item => !seen.has(item.slug))] };
      });
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [filters, hasMore, pages, restored]);

  return { ...progress, loading, error, hasMore, loadMore, restored, nextHref: exampleHref(filters, progress.page + 1) };
}
