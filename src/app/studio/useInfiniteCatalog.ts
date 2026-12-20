"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { catalogHref, type CatalogFilters } from "@/data/studio/catalog-query";
import type { CatalogOutput } from "@/data/studio/catalog";
import type { SkillFormat } from "@/data/studio/catalog-page";
import type { StudioMedia } from "@/data/studio/media-types";

export type CatalogCard = Pick<CatalogOutput, "id" | "name" | "output" | "href"> & { format: SkillFormat["value"]; asset: StudioMedia; motion?: StudioMedia; exampleCount?: number };
export type CatalogBatch = { page: number; items: CatalogCard[] };

export default function useInfiniteCatalog(items: CatalogCard[], page: number, pages: number, filters: CatalogFilters) {
  const [batches, setBatches] = useState<CatalogBatch[]>([{ page, items }]);
  const [lastPage, setLastPage] = useState(page);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const request = useRef<AbortController | null>(null);
  const completedPage = useRef(page);
  const hasMore = lastPage < pages;
  const nextHref = hasMore ? catalogHref(filters, lastPage + 1) : undefined;

  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);

  const loadMore = useCallback(async () => {
    // An observer and button may fire in the same frame. Lock before awaiting.
    if (!hasMore || completedPage.current >= pages || request.current) return;
    const nextPage = completedPage.current + 1;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`/api/skills/catalogue${catalogHref(filters, nextPage).slice("/skills".length)}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Catalogue request failed");
      const data = await response.json() as CatalogBatch;
      // A changed/deleted catalogue must not repeatedly append a clamped last page.
      if (data.page !== nextPage || !Array.isArray(data.items) || !data.items.length) throw new Error("Unexpected catalogue page");
      if (controller.signal.aborted) return;
      completedPage.current = data.page;
      setBatches(previous => {
        const seen = new Set(previous.flatMap(batch => batch.items.map(item => item.id)));
        return [...previous, { page: data.page, items: data.items.filter(item => !seen.has(item.id)) }];
      });
      setLastPage(data.page);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [filters, hasMore, pages]);

  return { batches, loading, error, hasMore, nextHref, loadMore };
}
