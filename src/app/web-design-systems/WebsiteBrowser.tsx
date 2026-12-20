"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, LayoutGrid, List, Search } from "lucide-react";
import type { Catalog, Listing } from "@/data/website-designs";
import { useBookmarks } from "./BookmarkButton";
import CompatibleTools from "@/components/directory/CompatibleTools";
import WebTabs from "../web-design/WebTabs";
import WebsiteGallery from "./WebsiteGallery";
import DesignComparison from "./DesignComparison";
import styles from "./websites.module.css";

function Spotlight({ items, catalog }: { items: Listing[]; catalog: Catalog }) {
  const [index, setIndex] = useState(0);
  const { brand, slug } = items[index % items.length];
  const apps = catalog === "apps";
  const href = `/${catalog}/${slug}`;
  return <header className={styles.intro} data-catalog={catalog}>
    <div className={styles.lead}>
      {apps && <span className={styles.kicker}>App Design</span>}
      <h1>{apps ? "App" : "Web"} design<br />systems for <em>Claude.</em></h1>
      <p>{apps
        ? "Try a working app, see how its screens respond and give Claude the design rules and code for your own project."
        : "Explore original systems and working websites inspired by familiar brands. Try each design on desktop or mobile, then take the code and design rules into your project."}</p>
      <div className={styles.actions}>
        {apps
          ? <Link className={styles.primary} href={href}>Try the {brand} style <ArrowRight size={16} aria-hidden /></Link>
          : <a className={`${styles.inline} ${styles.browse}`} href="#designs">Browse designs <ArrowDown size={16} aria-hidden /></a>}
        <Link className={styles.inline} href={apps ? "/skills?output=Web%20apps" : "/skills?output=Websites"}>
          {apps ? "Web app skills" : "Website skills"} <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
      <CompatibleTools />
    </div>
    <div className={styles.spotlight}>
      {apps ? <>
        <Link className={styles.demo} href={href} aria-label={`Preview the ${brand} design`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={slug} src={`/design-previews/${slug}.webp`} width={1100} height={680}
            alt={`App inspired by ${brand}`} fetchPriority="high" />
        </Link>
        <div className={styles.caption}>
          <Link href={href} aria-live="polite">{brand} <ArrowUpRight size={15} aria-hidden /></Link>
          {items.length > 1 && <>
            <small>{(index % items.length) + 1} / {items.length}</small>
            <button className={styles.icon} aria-label="Previous design" onClick={() => setIndex((index + items.length - 1) % items.length)}><ChevronLeft size={16} aria-hidden /></button>
            <button className={styles.icon} aria-label="Next design" onClick={() => setIndex((index + 1) % items.length)}><ChevronRight size={16} aria-hidden /></button>
          </>}
        </div>
      </> : <DesignComparison />}
    </div>
  </header>;
}

type Props = { templateCount: number; catalog: Catalog; items: Listing[]; initialCategory: string; initialQuery: string; initialSaved: boolean; initialList: boolean };

export default function WebsiteBrowser({ templateCount, catalog, items, initialCategory, initialQuery, initialSaved, initialList }: Props) {
  const apps = catalog === "apps";
  const label = catalog === "apps" ? "App" : "Website";
  const saved = useBookmarks();
  const [filters, setFilters] = useState({ category: initialCategory, query: initialQuery, savedOnly: initialSaved, list: initialList });
  const { category, query, savedOnly, list } = filters;
  function update(next: Partial<typeof filters>) {
    const values = { ...filters, ...next };
    setFilters(values);
    const params = new URLSearchParams();
    if (values.category) params.set("category", values.category);
    if (values.query) params.set("q", values.query);
    if (values.savedOnly) params.set("saved", "1");
    if (catalog !== "apps" && values.list) params.set("view", "list");
    window.history.replaceState(null, "", params.size ? `/${catalog}?${params}` : `/${catalog}`);
  }

  const categories = [...new Set(items.map(item => item.category))].sort();
  const matches = items.filter(item => (!category || item.category === category)
    && [item.brand, item.example, item.category, item.summary].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const bookmarks = matches.filter(item => saved.has(item.slug));
  const hasSaved = items.some(item => saved.has(item.slug));
  const visible = savedOnly ? bookmarks : matches;

  return <>
    <Spotlight key={catalog === "apps" ? category : catalog} catalog={catalog} items={visible.length ? visible : items} />
    <section id="designs" aria-label={`${label} designs`} className={styles.collection}>
      <div className={styles.toolbar}>
        {!apps && !savedOnly ? <WebTabs current="systems" templates={templateCount} systems={items.length}/> : <div className={styles.tabs}>
          <button aria-pressed={!savedOnly} onClick={() => update({ savedOnly: false })}>All designs <small>{matches.length}</small></button>
          <button aria-pressed={savedOnly} onClick={() => update({ savedOnly: true })}>Saved <small>{bookmarks.length}</small></button>
        </div>}
        <div className={styles.controls}>
          <label className={styles.search}><Search size={15} aria-hidden />
            <input type="search" aria-label={`Search ${label.toLowerCase()} designs`} placeholder="Search designs" value={query} maxLength={100}
              onChange={event => update({ query: event.target.value })} />
          </label>
          <label className={styles.select}>
            <select aria-label={`${label} category`} value={category} onChange={event => update({ category: event.target.value })}>
              <option value="">All categories</option>
              {categories.map(name => <option key={name}>{name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden />
          </label>
        </div>
        {catalog !== "apps" && <div role="group" aria-label="Design view" className={styles.viewSwitch}>
          <button className={styles.icon} title="Gallery view" aria-label="Gallery view" aria-pressed={!list} onClick={() => update({ list: false })}><LayoutGrid size={16} aria-hidden /></button>
          <button className={styles.icon} title="List view" aria-label="List view" aria-pressed={list} onClick={() => update({ list: true })}><List size={17} aria-hidden /></button>
        </div>}
      </div>
      {!list ? <WebsiteGallery items={visible} /> : <>
        <div className={styles.labels} aria-hidden="true">
          <span>{label}</span><span>Design system</span><span>Palette</span>
        </div>
        <ul>
          {visible.map(item => <li className={styles.row} key={item.slug}>
            <Link className={styles.entry} href={`/${catalog}/${item.slug}`} prefetch={false}>
              <div className={styles.brand}>
                {/* Small local snapshots of the downloadable pages. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/design-previews/${item.slug}-small.webp`} width={64} height={40} alt="" loading="lazy" />
                <strong>{item.brand}</strong>
              </div>
              <p>{item.summary}</p>
              <div className={styles.palette} aria-hidden="true">
                {item.swatches.map((color, index) => <i key={index} style={{ backgroundColor: color }} />)}
              </div>
            </Link>
          </li>)}
        </ul>
      </>}
      {!visible.length && <div className={styles.empty} role="status">
        <h2>{savedOnly && !hasSaved ? "No saved designs yet" : "No matching designs"}</h2>
        <p>{savedOnly && !hasSaved ? "Open a design and select Save to keep it in this browser." : "Try another name or category."}</p>
        <button className={styles.button} onClick={() => update({ category: "", query: "", savedOnly: false })}>Show all designs</button>
      </div>}
      <Link className={styles.more} href="/explore/library">Explore all artifacts <ArrowUpRight size={15} aria-hidden /></Link>
    </section>
  </>;
}
