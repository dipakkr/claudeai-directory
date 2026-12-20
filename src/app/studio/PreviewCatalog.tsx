"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { catalogHref, parseCatalogRequest, type CatalogFacets, type CatalogParams } from "@/data/studio/catalog-query";
import type { catalogPage, SkillFormat } from "@/data/studio/catalog-page";
import Catalog from "./Catalog";
import styles from "./catalog-preview.module.css";

type Result = ReturnType<typeof catalogPage>;
const keys = ["q", "output", "tag", "role", "palette", "sort", "page"] as const;

export function requestHref(params: CatalogParams) {
  const { filters, page } = parseCatalogRequest(params);
  return catalogHref(filters, page);
}

/**
 * Direct URLs are always rendered by CatalogPage on the server. In-place
 * filters use the same server catalogue query through its small JSON endpoint;
 * URL history remains navigable without remounting the directory or refetching
 * the full RSC tree. Keep existing cards visible until their replacements arrive.
 */
export default function PreviewCatalog({ initial, initialHref, facets, formats, skillCount, hero }: {
  initial: Result;
  initialHref: string;
  facets: CatalogFacets;
  formats: SkillFormat[];
  skillCount: number;
  hero: ReactNode;
}) {
  const search = useSearchParams();
  const href = requestHref(Object.fromEntries(keys.map(key => [key, search.getAll(key)])));
  const query = useQuery({
    queryKey: ["skills", "catalogue", href],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/skills/catalogue${href.slice("/skills".length)}`, { signal });
      if (!response.ok) throw new Error("Catalogue unavailable");
      return response.json() as Promise<Result>;
    },
    initialData: href === initialHref ? initial : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [lastResult, setLastResult] = useState(initial);
  if (query.data && !query.isPlaceholderData && query.data !== lastResult) setLastResult(query.data);
  const result = query.data ?? lastResult;
  const resultHref = catalogHref(result.filters, result.page);
  const showHero = resultHref === "/skills";
  // Do not hide or discard previous cards during an API hiccup.
  const updating = query.isFetching && href !== resultHref;
  function navigate(next: string) {
    if (next !== href) window.history.pushState(null, "", next);
  }
  return <>
    {showHero && hero}
    {query.isError && <div className={styles.refreshStatus} role="status">
      Could not refresh the skills. Showing previous results. <button type="button" onClick={() => void query.refetch()}>Retry</button>
    </div>}
    <Catalog key={resultHref} {...result} facets={facets} skillCount={skillCount} preview hasHero={showHero}
      formats={formats} onNavigate={navigate} updating={updating} />
  </>;
}
