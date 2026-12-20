import Link from "next/link";
import { Suspense } from "react";
import { DirectorySkeleton } from "@/components/directory/DirectorySkeleton";
import { ArrowDownAZ, ArrowRight, Bookmark, LayoutGrid, List, X } from "lucide-react";
import ArtifactDialog from "./submit/ArtifactDialog";
import InfiniteExamples from "./InfiniteExamples";
import { examplePage } from "./catalog-page";
import { exampleHref, parseFilters, type ExampleParams } from "./catalog-query";
export type { ExampleParams } from "./catalog-query";
import { allArtifactExamples } from "./reviewed-artifacts";
import DirectoryHero, { AgentLogos } from "@/components/directory/DirectoryHero";
import heroStyles from "@/components/directory/directory-hero.module.css";
import styles from "./builder.module.css";

const featured = ["luminous-gradient-og-02", "shopify-product-hero-01", "motion-cinematic-launch-04"].flatMap(slug => {
  const item = allArtifactExamples.find(example => example.slug === slug);
  return item ? [{ href: `/explore/${slug}`, title: item.title, image: item.image }] : [];
});

function Introduction() {
  return <DirectoryHero
    section="explore"
    label="Explore"
    title={<>See what you can<br />build with <span>Claude.</span></>}
    description="Explore Claude artifacts and the prompts, chats and files behind them. Share your own work."
    actions={<>
      <ArtifactDialog className={heroStyles.primary} />
      <AgentLogos />
    </>}
    slides={featured}
  />;
}

export default async function ExampleBrowser({ searchParams }: { searchParams: Promise<ExampleParams> }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const intro = !filters.selected && !filters.query && !filters.sourceOnly && !filters.savedOnly;

  return (
    <div className={styles.container}>
      {intro && <Introduction />}
      <Suspense fallback={<DirectorySkeleton variant="results" />}>
        <Results filters={filters} params={params} intro={intro} />
      </Suspense>
    </div>
  );
}

async function Results({ filters, params, intro }: { filters: ReturnType<typeof parseFilters>; params: ExampleParams; intro: boolean }) {
  const { selected, query, sourceOnly, savedOnly, list, alphabetical } = filters;
  const path = "/explore/library";
  const { items, page, pages, total, matches, editable, revision } = await examplePage(params, true);
  const access = savedOnly ? "saved" : sourceOnly ? "source" : "";

  function catalogHref({ format = selected?.id ?? "", search = query, tab = access, number = 1, rows = list, byName = alphabetical } = {}) {
    const next = new URLSearchParams();
    if (format) next.set("format", format);
    if (search) next.set("q", search);
    if (tab) next.set("access", tab);
    if (rows) next.set("view", "list");
    if (byName) next.set("sort", "name");
    if (number > 1) next.set("page", String(number));
    return next.size ? `${path}?${next}` : path;
  }

  return (
    <>
      {!intro && (
        <header className={styles.collection}>
          <h1>{selected?.label ?? (savedOnly ? "Saved artifacts" : sourceOnly ? "Editable artifacts" : query ? "Search results" : "All artifacts")}</h1>
          <p>{query ? (
            <>Results for “{query}” <Link href={catalogHref({ search: "" })}>Clear search <X size={14} aria-hidden /></Link></>
          ) : selected?.description ?? (savedOnly ? "Your bookmarks are stored in this browser." : sourceOnly ? "Download source files and adapt them with your own content." : "Browse the full collection.")}
            {selected?.id === "websites" && <Link href="/web-design">Browse web templates and design systems <ArrowRight size={14} aria-hidden /></Link>}
          </p>
        </header>
      )}
      <section className={styles.results} aria-label="Example results">
        <div className={styles.toolbar}>
          <nav aria-label="Example collections" className={styles.tabs}>
            <Link href={catalogHref({ tab: "" })} aria-current={!access ? "page" : undefined}>All<span className={styles.longLabel}> artifacts</span> <small>{matches}</small></Link>
            <Link href={catalogHref({ tab: "source" })} aria-current={sourceOnly ? "page" : undefined}>Editable<span className={styles.longLabel}> files</span> <small>{editable}</small></Link>
            <Link href={catalogHref({ tab: "saved" })} aria-current={savedOnly ? "page" : undefined}><Bookmark size={14} aria-hidden /> Saved</Link>
          </nav>
          <nav aria-label="Display options" className={styles.views}>
            <Link href={catalogHref({ byName: !alphabetical })} aria-label={alphabetical ? "Restore curated order" : "Sort by name"} aria-current={alphabetical || undefined} title={alphabetical ? "Restore curated order" : "Sort by name"}>
              <ArrowDownAZ size={17} aria-hidden />
            </Link>
            <Link href={catalogHref({ rows: false, number: page })} aria-current={!list || undefined} aria-label="Grid view" title="Grid view"><LayoutGrid size={16} aria-hidden /></Link>
            <Link href={catalogHref({ rows: true, number: page })} aria-current={list || undefined} aria-label="List view" title="List view"><List size={18} aria-hidden /></Link>
          </nav>
        </div>
        {total > 0 ? (
          <InfiniteExamples key={`${exampleHref(filters, page)}:${revision}`} revision={revision} initial={items} page={page} pages={pages} total={total} filters={filters} />
        ) : (
          <div className={styles.empty} role="status">
            <h2>{query ? "No matching artifacts" : "No artifacts yet"}</h2>
            {query && <p>Try a different search or browse all examples.</p>}
            {sourceOnly && <Link href={catalogHref({ tab: "" })}>Include preview-only examples <ArrowRight size={15} aria-hidden /></Link>}
            <Link href={path}>Browse all artifacts <ArrowRight size={15} aria-hidden /></Link>
          </div>
        )}

      </section>
    </>
  );
}
