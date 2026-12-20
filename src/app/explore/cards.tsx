"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Bookmark, Play } from "lucide-react";
import type { ArtifactExample } from "./artifacts";
import styles from "./builder.module.css";

const savedKey = "cad:saved-examples";
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(savedKey, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(savedKey, notify);
  };
}

function readSaved() {
  try { return localStorage.getItem(savedKey) ?? "[]"; }
  catch { return "[]"; }
}

export type ExampleCard = Pick<ArtifactExample, "slug" | "title" | "description" | "image" | "thumbnail" | "format"> & {
  label: string;
  author?: string;
  video: boolean;
  editable: boolean;
};

export default function ExampleCards({ items, savedOnly, list, offset }: {
  items: ExampleCard[];
  savedOnly: boolean;
  list: boolean;
  offset: number;
}) {
  const stored = useSyncExternalStore(subscribe, readSaved, () => null);
  const [error, setError] = useState(false);
  let saved = new Set<string>();
  try { saved = new Set(JSON.parse(stored ?? "[]")); } catch { /* Ignore malformed entries. */ }

  function toggle(slug: string) {
    const next = new Set(saved);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    try {
      localStorage.setItem(savedKey, JSON.stringify([...next]));
      setError(false);
      window.dispatchEvent(new Event(savedKey));
    } catch { setError(true); }
  }

  const visible = savedOnly ? items.filter((item) => saved.has(item.slug)) : items;
  if (savedOnly && stored === null) return <p className={styles.empty} role="status">Loading saved artifacts…</p>;
  if (!visible.length) return (
    <div className={styles.empty} role="status">
      <h2>{saved.size ? "No saved artifacts match these filters" : "No saved artifacts yet"}</h2>
      <p>Use the bookmark on any artifact to save it in this browser.</p>
      <Link href="/explore/library">Explore artifacts</Link>
    </div>
  );

  return <>
    {error && <p role="alert">This browser blocked saving. Allow local storage to use bookmarks.</p>}
    {list && (
      <div className={styles.columnLabels} aria-hidden="true">
        <span>#</span><span>Example</span><span>Description</span><span>Format</span>
      </div>
    )}
    <div className={list ? styles.list : styles.artifactGrid}>
      {visible.map((item, index) => {
        const isSaved = saved.has(item.slug);
        return (
          <article className={styles.artifact} key={item.slug}>
            {list && <span className={styles.number}>{offset + index + 1}</span>}
            <div className={styles.media} data-format={item.format}>
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  srcSet={item.thumbnail && item.thumbnail !== item.image ? `${item.thumbnail} 480w, ${item.image} 960w` : undefined}
                  sizes={list ? "52px" : "(max-width: 365px) 90vw, (max-width: 720px) 46vw, (max-width: 900px) 30vw, (max-width: 1180px) 25vw, 315px"}
                  alt="" loading={index < 2 ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer"
                />
              ) : <span className={styles.noImage}>{item.title}</span>}
              {item.video && <span className={styles.play} aria-hidden><Play size={12} fill="currentColor" /></span>}
            </div>
            <h2><Link prefetch={false} href={`/explore/${item.slug}`}>{item.title}</Link></h2>
            {list && <p className={styles.description}>{item.description}</p>}
            <p className={styles.metadata}>
              {item.label}{item.author && <span>{item.author}</span>}
              {item.editable && <span>Editable</span>}
              {item.video && <span className="sr-only">Video example</span>}
            </p>
            <button type="button" onClick={() => toggle(item.slug)} className={styles.save}
              aria-label={`Save ${item.title}`} aria-pressed={isSaved}
              title={isSaved ? "Remove from saved" : "Save in this browser"}>
              <Bookmark fill={isSaved ? "currentColor" : "none"} size={16} strokeWidth={1.7} aria-hidden />
            </button>
          </article>
        );
      })}
    </div>
  </>;
}
