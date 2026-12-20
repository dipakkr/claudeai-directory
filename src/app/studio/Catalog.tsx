"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, ChevronDown, Film, ImageIcon, Monitor, Presentation, Search, SlidersHorizontal, X } from "lucide-react";
import type { SkillFormat } from "@/data/studio/catalog-page";
import { catalogHref, formatLabels, CATALOG_PAGE_SIZE, type CatalogFilters, type CatalogFacets } from "@/data/studio/catalog-query";
import MarketplaceSkillCard from "./MarketplaceSkillCard";
import MediaPreviewLink from "./MediaPreviewLink";
import useInfiniteCatalog, { type CatalogCard } from "./useInfiniteCatalog";
import styles from "./studio.module.css";
import previewStyles from "./catalog-preview.module.css";
import { useSkillPrices } from "./useSkillPrices";

const primaryTags = ["YouTube thumbnails", "Motion", "LinkedIn", "Shopify", "Amazon", "Pinterest", "Advertising", "Doodles", "Ecommerce", "Product photography", "Seasonal", "Surreal", "Editorial", "Paper craft", "Engraving", "Diagrams", "Isometric", "OG images"];
const quickUseTags = ["YouTube thumbnails", "OG images", "Product photography", "Editorial", "LinkedIn", "Motion"];
const outputIcons = { Web: Monitor, Images: ImageIcon, "3D Models": Box, Slides: Presentation, Video: Film };
type Props = { formats: SkillFormat[]; onNavigate?: (href: string) => void; updating?: boolean; items: CatalogCard[]; facets: CatalogFacets; filters: CatalogFilters; total: number; page: number; pages: number; skillCount: number; preview?: boolean; hasHero?: boolean };

export default function Catalog({ formats, items, facets, filters, total, page, pages, skillCount, preview = false, hasHero = false, onNavigate, updating = false }: Props) {
  const router = useRouter();
  const priceLabel = useSkillPrices();
  const [transitioning, startTransition] = useTransition();
  const pending = updating || transitioning;
  const [filtersOpen, setFiltersOpen] = useState(preview && Boolean(filters.tag.some(value => !quickUseTags.includes(value)) || filters.role.length || filters.palette.length));
  const { batches, loading, error, hasMore, nextHref, loadMore } = useInfiniteCatalog(items, page, pages, filters);
  const sentinel = useRef<HTMLDivElement>(null);
  const loadedCount = batches.reduce((count, batch) => count + batch.items.length, 0);
  useEffect(() => {
    if (!hasMore || pending || error || !sentinel.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) void loadMore();
    }, { rootMargin: "600px 0px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, pending, error, loadMore, loadedCount]);
  const activeCount = filters.role.length + filters.palette.length + filters.output.length + filters.tag.length;
  function update(next: CatalogFilters) {
    window.scrollTo({ top: 0, behavior: "instant" });
    const href = catalogHref(next);
    if (onNavigate) onNavigate(href);
    else startTransition(() => router.push(href, { scroll: false }));
  }
  function toggle(key: "output" | "tag" | "role" | "palette", value: string) {
    update({ ...filters, [key]: filters[key].includes(value) ? filters[key].filter(item => item !== value) : [...filters[key], value] });
  }
  function reset() { update({ q: "", output: [], tag: [], role: [], palette: [], sort: "newest" }); }
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    update({ ...filters, q: String(new FormData(event.currentTarget).get("q") ?? "").trim() });
  }
  const visibleTags = facets.tag.filter(item => primaryTags.includes(item.value) || filters.tag.includes(item.value));
  const selectedFormats = filters.output.flatMap(value => value === "Web" ? ["Websites", "Web apps"] : [value]);
  const secondaryFilterCount = activeCount - filters.output.length;
  const quickUses = quickUseTags.flatMap(value => facets.tag.filter(item => item.value === value));
  const filterFields = (
    <>
      <fieldset disabled={pending}><legend>By use</legend>{visibleTags.map(({value, count}) => <label key={value}><input type="checkbox" checked={filters.tag.includes(value)} onChange={() => toggle("tag", value)}/><span>{value}</span><small>{count}</small></label>)}</fieldset>
      {(["role", "palette"] as const).map(key => <fieldset disabled={pending} key={key}><legend>{key === "role" ? "By role" : "By style"}</legend>{facets[key].map(({value, count}) => <label key={value}><input type="checkbox" checked={filters[key].includes(value)} onChange={() => toggle(key, value)}/><span>{value}</span><small>{count}</small></label>)}</fieldset>)}
    </>
  );
  const searchField = (
    <form className={preview ? previewStyles.search : styles.search} onSubmit={search} role="search">
      <button type="submit" aria-label="Search catalogue" disabled={pending}><Search size={16} /></button>
      <input key={filters.q} name="q" type={preview ? "search" : undefined} aria-label="Search skills" placeholder="Search skills…" defaultValue={filters.q} maxLength={200} />
      {filters.q && <button type="button" aria-label="Clear search" disabled={pending} onClick={() => update({ ...filters, q: "" })}><X size={14} /></button>}
    </form>
  );
  const sortField = (
    <label className={preview ? previewStyles.sort : styles.sort}>
      <select aria-label="Sort outputs" disabled={pending} value={filters.sort} onChange={event => update({ ...filters, sort: event.target.value })}>
        <option value="newest">Newest first</option><option value="featured">Featured</option><option value="name">Name A–Z</option>
      </select>
      <ChevronDown size={13} aria-hidden="true" />
    </label>
  );

  return <div className={preview ? previewStyles.shell : styles.catalogShell}>
    {!preview && <aside className={`${styles.filters} ${filtersOpen ? styles.filtersOpen : ""}`} id="catalog-filters" aria-label="Filter outputs">
      <div className={styles.filterHeading}><strong>Filters</strong><button type="button" aria-label="Close filters" onClick={() => setFiltersOpen(false)}><X size={16}/></button><SlidersHorizontal className={styles.desktopFilterIcon} size={15}/></div>
      <fieldset disabled={pending}><legend>By output</legend>{facets.output.map(({value, count}) => { const Icon = outputIcons[value as keyof typeof outputIcons]; return <label key={value}><input type="checkbox" checked={filters.output.includes(value)} onChange={() => toggle("output", value)}/>{Icon && <Icon size={14}/>}<span>{value}</span><small>{count}</small></label>; })}</fieldset>
      {filterFields}
    </aside>}
    <main className={preview ? previewStyles.catalog : styles.catalog} id="collection" aria-busy={pending}>
      {preview ? <>
        <header className={previewStyles.heading}>
          {hasHero ? <h2>Browse by format</h2> : <div>
            <h1>Skills</h1>
            {selectedFormats.includes("Websites")
              ? <p>Choose a website skill or <Link href="/web-design" className="text-primary underline underline-offset-4">browse web templates and design systems</Link> for working examples.</p>
              : <p>Choose what you want to make. Open a skill to see examples and how to use it.</p>}
          </div>}
          {searchField}
        </header>
        <div className={previewStyles.formats} role="group" aria-label="Filter by output">
          {formats.map(({ value, label, poster }) => {
            const selected = selectedFormats.includes(value);
            return <button key={value} type="button" aria-pressed={selected} disabled={pending}
              onClick={() => update({ ...filters, output: selected && selectedFormats.length === 1 ? [] : [value] })}>
              {/* The catalog provides a small, local WebP cover for each format. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={poster} width={160} height={76} alt="" decoding="async" />
              <span>{label}</span>
            </button>;
          })}
        </div>
        <div className={previewStyles.toolbar}>
          <div className={previewStyles.outputs}>
            <button type="button" aria-pressed={!activeCount && !filters.q} disabled={pending} onClick={reset}>All skills <small>{skillCount}</small></button>
            {selectedFormats.map(value => <button type="button" key={value} aria-pressed disabled={pending}
              onClick={() => update({ ...filters, output: selectedFormats.filter(item => item !== value) })}>
              {formatLabels[value as keyof typeof formatLabels] ?? value} <X size={13} />
            </button>)}
          </div>
          <div className={previewStyles.actions}>
            <Link href="/skills/packs" className={previewStyles.packs}>Skill packs</Link>
            <button type="button" className={previewStyles.filterButton} aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
              <SlidersHorizontal size={14} aria-hidden="true" /> Filters{secondaryFilterCount ? ` (${secondaryFilterCount})` : ""}
            </button>
            {sortField}
          </div>
        </div>
        <div className={previewStyles.quickUses} role="group" aria-label="Popular skill uses">
          {quickUses.map(({value, count}) => <button key={value} type="button" aria-pressed={filters.tag.includes(value)} disabled={pending} onClick={() => toggle("tag", value)}>{value}<small>{count}</small></button>)}
        </div>
        <div id="catalog-filters" className={previewStyles.filterPanel} hidden={!filtersOpen}>
          {filterFields}
        </div>
      </> : <>
        <div className={styles.catalogHeading}><div><div className={styles.titleRow}>{hasHero ? <h2>All skills</h2> : <h1>Skills marketplace</h1>}<span>{skillCount} skills</span></div>{!hasHero && <p>Explore the examples and find a skill for your project.</p>}</div>{searchField}</div>
        <div className={styles.catalogToolbar}><span className={styles.selectedTab}><Monitor size={14}/> Skills <small>{skillCount}</small></span><div className={styles.toolbarActions}><Link href="/skills/packs" className="text-sm underline underline-offset-4">Skill packs</Link><button className={styles.filterToggle} type="button" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={14}/> Filters{activeCount ? ` (${activeCount})` : ""}</button>{sortField}</div></div>
      </>}
      <div className={preview ? previewStyles.summary : styles.filterSummary}><span role="status">{pending ? "Updating…" : total ? `${(page - 1) * CATALOG_PAGE_SIZE + 1}–${Math.min((page - 1) * CATALOG_PAGE_SIZE + loadedCount, total)} of ${total} skills` : "No skills found"}</span>{Boolean(activeCount || filters.q) && <button type="button" disabled={pending} onClick={reset}>Clear filters <X size={12}/></button>}</div>
      {items.length ? <div className={preview ? previewStyles.batches : styles.catalogBatches}>{batches.map((batch, batchIndex) => <div className={`${preview ? previewStyles.grid : styles.outputGrid} ${styles.catalogBatch}`} key={batch.page} data-catalogue-batch={batch.page}>{batch.items.map((item, index) => {
        const Icon = outputIcons[item.output] ?? Box;
        const slug = item.href.split("?")[0].split("/").pop() || "";
        const price = priceLabel(slug);
        if (preview) return <MarketplaceSkillCard key={item.id} item={item} price={price} priority={batchIndex === 0 && index < 4} />;
        return <article key={item.id} className={styles.outputCard}>
          <div>
            <MediaPreviewLink href={item.href} name={item.name} className={styles.outputImage} asset={item.asset} motion={item.motion} priority={batchIndex === 0 && index < 4}>
              <span className={styles.outputType} title={item.output + " output"} aria-label={item.output + " output"}><Icon size={14}/></span>
            </MediaPreviewLink>
          </div>
          <div className={styles.cardTitle}>
            <Link prefetch={false} href={item.href} title={item.name}>{item.name}</Link>
            <small className={styles.skillPrice}>{price}</small>
          </div>
        </article>; })}</div>)}</div> : <div className={preview ? previewStyles.empty : styles.empty}><Search size={24}/><h2>No matching skills</h2><p>Try a different search or clear your filters.</p><button type="button" className={preview ? previewStyles.filterButton : styles.darkButton} onClick={reset}>Clear filters</button></div>}
      {hasMore && <div ref={sentinel} className={preview ? previewStyles.loadMore : styles.loadMore} aria-busy={loading}>
        <span role="status">{error ? "Couldn’t load more skills. Please try again." : loading ? "Loading more skills…" : "More skills below"}</span>
        <button type="button" disabled={loading || pending} onClick={() => void loadMore()}>{error ? "Try again" : loading ? "Loading…" : "Load more"}</button>
        <noscript><a href={nextHref}>Next skills</a></noscript>
      </div>}
      {!hasMore && loadedCount > CATALOG_PAGE_SIZE && <p className={preview ? previewStyles.end : styles.endOfResults}>You’ve seen all {total} skills.</p>}
    </main>
  </div>;
}
