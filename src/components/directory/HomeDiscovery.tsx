"use client";

import { Fragment, memo, useEffect, useRef, type ReactNode } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import type { HomeDiscoveryGroup, HomeDiscoveryPage, HomeServer } from "@/lib/server/home-discovery";
import { SkillCards } from "./HomeSections";
import styles from "./directory-home.module.css";

function ServerRows({ items }: { items: HomeServer[] }) {
  return <ul className={styles.servers}>
    {items.map(({ slug, name, href, description, iconUrl, category }) => (
      <li key={slug}>
        <Link href={href} prefetch={false}>
          <span className={styles.logo} aria-hidden="true">
            {iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- small reviewed catalog logo
              <img src={iconUrl} width={32} height={32} alt="" loading="lazy" />
            ) : name[0].toUpperCase()}
          </span>
          <div>
            <div className={styles.serverName}>
              <strong>{name}</strong>
              {category && <span>{category.replace(/[-_]/g, " ")}</span>}
            </div>
            <p>{description}</p>
          </div>
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      </li>
    ))}
  </ul>;
}

const headers = {
  skills: ["Skills", "All skills", "/skills"],
  mcp: ["MCP servers", "All servers", "/mcp"],
  designs: ["Design systems", "All designs", "/web-design-systems"],
};

const DiscoveryRow = memo(function DiscoveryRow({ group }: { group: HomeDiscoveryGroup }) {
  const [heading, label, href] = headers[group.kind];
  return (
    <section aria-labelledby={group.id} data-collection={group.kind}>
      <div className={styles.heading}>
        <h2 id={group.id}>{heading}</h2>
        <Link href={href} prefetch={false} className={styles.more}>{label}<ArrowRight size={14} aria-hidden /></Link>
      </div>
      {group.kind === "mcp" && <ServerRows items={group.items} />}
      {group.kind === "skills" && <SkillCards items={group.items} />}
      {group.kind === "designs" && <div className={`${styles.designs} ${styles.designRow}`}>
        {group.items.map(({ name, href, image, swatches }) => (
          <Link key={href} href={href} prefetch={false}>
            <div className={styles.designImage}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-rendered WebP covers */}
              <img src={image} width={1100} height={680} loading="lazy" decoding="async" alt="" />
            </div>
            <span className={styles.designLabel}>{name}
              <span className={styles.palette} aria-hidden>{swatches.map((color, i) => <i key={i} style={{ backgroundColor: color }} />)}</span>
            </span>
          </Link>
        ))}
      </div>}
    </section>
  );
});

class CatalogChanged extends Error {}

export default function HomeDiscovery({ first, children }: { first: HomeDiscoveryPage; children: ReactNode }) {
  const marker = useRef<HTMLDivElement>(null);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError, error } = useInfiniteQuery({
    queryKey: ["home-discovery", first.nextCursor],
    initialPageParam: null as string | null,
    initialData: { pageParams: [null], pages: [first] },
    queryFn: async ({ pageParam, signal }): Promise<HomeDiscoveryPage> => {
      if (!pageParam) return first;
      const response = await fetch(`/api/home-discovery?cursor=${encodeURIComponent(pageParam)}`, { signal });
      if (response.status === 409) throw new CatalogChanged();
      if (!response.ok) throw new Error("Couldn’t load more resources.");
      return response.json();
    },
    getNextPageParam: page => page.nextCursor ?? undefined,
    staleTime: Infinity,
    retry: (attempt, error) => !(error instanceof CatalogChanged) && attempt < 1,
  });

  useEffect(() => {
    if (!marker.current || !hasNextPage || isFetchingNextPage || isFetchNextPageError || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void fetchNextPage({ cancelRefetch: false });
    }, { rootMargin: "480px 0px" });
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError, data.pages.length]);

  const refreshed = error instanceof CatalogChanged;
  return <>
    {data.pages.flatMap(page => page.groups).map((group, index) => (
      <Fragment key={group.id}>
        <DiscoveryRow group={group} />
        {index === 0 && children}
      </Fragment>
    ))}
    <div ref={marker} className={styles.loadMore}>
      <span role="status">
        {refreshed ? "The catalog has changed." : isFetchNextPageError ? "More resources couldn’t load." : isFetchingNextPage ? "Loading more resources…" : null}
      </span>
      {refreshed ? <button onClick={() => window.location.reload()}>Refresh catalog</button>
        : hasNextPage ? <button disabled={isFetchingNextPage} onClick={() => void fetchNextPage({ cancelRefetch: false })}>
          {isFetchNextPageError ? "Try again" : "Load more"}
        </button> : <a href="#directory-content">Back to top <ArrowUp size={15} aria-hidden /></a>}
    </div>
  </>;
}
