"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, LayoutGrid, List, Search, X } from "lucide-react";
import type { TemplateCard } from "@/data/web-templates";
import type { Listing } from "@/data/website-designs";
import BookmarkButton, { useBookmarks } from "../web-design-systems/BookmarkButton";
import CollectionBanner from "@/components/directory/CollectionBanner";
import WebTabs from "./WebTabs";
import styles from "./gallery.module.css";
import shared from "../web-design-systems/websites.module.css";

type Filters = { category: string; query: string; list: boolean };
type Props = {
  items: TemplateCard[];
  designs: Listing[];
  categories: string[];
  initial: Filters;
  savedOnly: boolean;
};

// Only the two catalog views use the shared four-column grid. Keep related
// templates on individual project pages and the existing list view intact.
function cardStyles(catalog: boolean, list: boolean) {
  return catalog && !list
    ? { grid: shared.gallery, cover: shared.cover, save: shared.saveDesign }
    : styles;
}

export function TemplateGrid({ items, list = false, catalog = false }: { items: TemplateCard[]; list?: boolean; catalog?: boolean }) {
  const card = cardStyles(catalog, list);
  return (
    <ul className={card.grid} data-list={list}>
      {items.map((item, i) => (
        <li key={item.slug}>
          <Link href={`/web-design/${item.slug}`} prefetch={false}>
            <div className={card.cover} data-family={item.category}>
              {/* A local capture of the actual page. Only a selected project runs its scripts. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/design-previews/templates/${item.slug}.webp`}
                alt=""
                width={1100}
                height={720}
                loading={i < (catalog && !list ? 4 : 3) ? "eager" : "lazy"}
                decoding="async"
              />
              <span>
                Live preview <ArrowUpRight size={15} />
              </span>
            </div>
            <div className={styles.label}>
              <strong>{item.title}</strong>
              <span>
                {item.category} <i>·</i> {item.brand}
              </span>
            </div>
            {list && <p>{item.summary}</p>}
          </Link>
          <div className={card.save}>
            <BookmarkButton slug={`template:${item.slug}`} brand={item.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function matches(query: string, fields: string[]) {
  const normalize = (text: string) => text.toLowerCase().replace(/[-–]/g, "");
  const keywords = normalize(fields.join(" "));
  return normalize(query.trim())
    .split(/\s+/)
    .every((word) => keywords.includes(word));
}

export default function TemplateGallery({ items, designs, categories, initial, savedOnly }: Props) {
  const saved = useBookmarks();
  const [filters, setFilters] = useState(initial);
  const { query, category, list } = filters;
  const card = cardStyles(true, list);
  function filter(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    const params = new URLSearchParams();
    if (savedOnly) params.set("saved", "1");
    if (next.query) params.set("q", next.query);
    if (next.category) params.set("category", next.category);
    if (next.list) params.set("view", "list");
    window.history.replaceState(null, "", params.size ? "/web-design?" + params : "/web-design");
  }
  const visible = items.filter(
    (t) =>
      (!savedOnly || saved.has("template:" + t.slug)) &&
      (!category || t.category === category) &&
      matches(query, [t.title, t.brand, t.summary, t.example, t.category, ...t.components]),
  );
  const savedDesigns =
    savedOnly && !category
      ? designs.filter((d) => saved.has(d.slug) && matches(query, [d.brand, d.summary, d.category, d.example]))
      : [];

  return (
    <>
      <CollectionBanner
        title="Web design"
        description="Try a working template, then take the code, design rules and Claude skill into your project."
        previews={["fashion-store", "analytics-dashboard", "startup-launch"].map((slug) => ({
          src: `/design-previews/templates/${slug}.webp`, width: 1100, height: 720,
        }))}
      />
      <section className={styles.collection} aria-label={savedOnly ? "Saved web designs" : "Web templates"}>
        <div className={styles.bar}>
          <WebTabs
            current={savedOnly ? "saved" : "templates"}
            templates={items.length}
            systems={designs.length}
          />
          <div className={styles.tools}>
            <label className={shared.search}>
              <Search size={15} />
              <input
                aria-label="Search templates"
                type="search"
                placeholder={savedOnly ? "Search saved…" : "Search templates…"}
                maxLength={100}
                value={query}
                onChange={(e) => filter({ query: e.target.value })}
              />
            </label>
            <div className={shared.viewSwitch} role="group" aria-label="Template view">
              <button
                className={shared.icon}
                aria-label="Gallery view"
                aria-pressed={!list}
                onClick={() => filter({ list: false })}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                className={shared.icon}
                aria-label="List view"
                aria-pressed={list}
                onClick={() => filter({ list: true })}
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>
        {!savedOnly && (
          <div className={styles.filters} role="group" aria-label="Project category">
            {["", ...categories].map((c) => (
              <button key={c} aria-pressed={category === c} onClick={() => filter({ category: c })}>
                {c || "All templates"}
              </button>
            ))}
          </div>
        )}
        <span className="sr-only" role="status">
          {visible.length + savedDesigns.length} results
        </span>
        {savedOnly && visible.length > 0 && <h2>Templates</h2>}
        <TemplateGrid items={visible} list={list} catalog />
        {savedDesigns.length > 0 && (
          <>
            <h2>Design systems</h2>
            <ul className={card.grid} data-list={list}>
              {savedDesigns.map((d) => (
                <li key={d.slug}>
                  <Link href={`/web-design-systems/${d.slug}`} prefetch={false}>
                    <div className={card.cover}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/design-previews/${d.slug}.webp`}
                        alt=""
                        width="1100"
                        height="680"
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.label}>
                      <strong>{d.brand}</strong>
                      <span>{d.category}</span>
                    </div>
                    {list && <p>{d.summary}</p>}
                  </Link>
                  <div className={card.save}>
                    <BookmarkButton slug={d.slug} brand={d.brand} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        {!visible.length && !savedDesigns.length && (
          <div className={shared.empty}>
            {savedOnly && !query && !category ? (
              <>
                <h2>Save a design for later</h2>
                <p>Use the bookmark on any template or design system to keep it in this browser.</p>
                <Link href="/web-design" className={shared.button}>
                  Browse templates
                </Link>
              </>
            ) : (
              <>
                <h2>No matches</h2>
                <button className={shared.button} onClick={() => filter({ category: "", query: "" })}>
                  <X size={14} />
                  Clear filters
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </>
  );
}
