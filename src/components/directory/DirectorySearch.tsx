"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Bot, Boxes, Compass, Layers, Library, PanelsTopLeft, Plug, Search, Smartphone, X } from "lucide-react";
import type { DirectoryHit } from "@/lib/directory-search";
import styles from "./directory-shell.module.css";

const icons = {
  Skill: Boxes, "Web template": PanelsTopLeft, Artifact: Compass, "Web design system": Layers, "App design": Smartphone,
  "MCP server": Plug, Agent: Bot, Collection: Library, Guide: BookOpen,
};

export default function DirectorySearch({ explore, params }: { explore: boolean; params: URLSearchParams }) {
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const pendingSubmit = useRef(false);
  const listId = useId();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [value, setValue] = useState(params.get("q") ?? "");
  const [index, setIndex] = useState(-1);
  const [response, setResponse] = useState<{ query: string; items: DirectoryHit[] | null }>();
  const query = value.trim();
  const open = expanded && query.length >= 2;
  const hits = response?.query === query ? response.items : undefined;
  const active = index === -1 && !explore && hits?.length ? 0 : index;

  function focusSearch() {
    setExpanded(true);
    requestAnimationFrame(() => input.current?.select());
  }

  function close() {
    pendingSubmit.current = false;
    setExpanded(false);
    setIndex(-1);
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input,textarea,select,[role=dialog]"))) return;
      event.preventDefault();
      focusSearch();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Keep the debounced request small and discard late replies, including errors.
    // Cleanup can also run after the response body was read or during a route change.
    let current = true;
    const timer = window.setTimeout(async () => {
      try {
        const result = await fetch(`/api/directory-search?q=${encodeURIComponent(query)}`);
        if (!result.ok) throw new Error("Search unavailable");
        if (!current) return;
        const items: DirectoryHit[] = await result.json();
        if (!current) return;
        setResponse({ query, items });
        // Enter may arrive before the debounce or the first response.
        if (pendingSubmit.current && items.length) {
          close();
          input.current?.blur();
          router.push(items[0].href);
        }
      } catch {
        if (!current) return;
        pendingSubmit.current = false;
        setResponse({ query, items: null });
      }
    }, 180);
    return () => { current = false; clearTimeout(timer); };
  }, [query, open, router]);

  const label = explore ? "Search artifacts" : "Search directory";
  return <>
    <button ref={toggle} type="button" className={styles.searchToggle} aria-expanded={expanded} aria-label={label} onClick={focusSearch}>
      <Search size={18} aria-hidden />
    </button>
    <form className={styles.search} data-expanded={expanded} role="search" action="/explore/library" method="get"
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onSubmit={event => {
        if (explore && active === -1) return;
        event.preventDefault();
        const hit = hits?.[active];
        if (open && hit) {
          close();
          input.current?.blur();
          router.push(hit.href);
        } else if (open && hits === undefined) {
          pendingSubmit.current = true;
        } else focusSearch();
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") {
          event.preventDefault();
          close();
          input.current?.blur();
          toggle.current?.focus();
        } else if (hits?.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          const next = event.key === "ArrowDown" ? (active + 1) % hits.length : active <= 0 ? hits.length - 1 : active - 1;
          setIndex(next);
          document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
        }
      }}>
      {["format", "access", "view", "sort"].map(name => params.get(name)
        ? <input key={name} type="hidden" name={name} value={params.get(name)!} /> : null)}
      <button aria-label="Submit search" type="submit"><Search size={16} aria-hidden /></button>
      <input ref={input} type="search" name="q" role="combobox" aria-autocomplete="list" autoComplete="off"
        placeholder={explore ? "Search artifacts…" : "Search skills, designs, tools…"} aria-label={label} maxLength={120}
        aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-activedescendant={open && hits?.[active] ? `${listId}-${active}` : undefined}
        value={value} onFocus={() => setExpanded(true)}
        onChange={event => { pendingSubmit.current = false; setValue(event.target.value); setIndex(-1); }} />
      <kbd>/</kbd>
      <button className={styles.closeSearch} type="button" aria-label="Close search" onClick={() => { close(); toggle.current?.focus(); }}><X size={18} aria-hidden /></button>
      {open && <div className={styles.results}>
        <div id={listId} role="listbox" aria-label="Directory results" aria-busy={hits === undefined}>
          {hits?.map(({ title, href, kind }, i) => {
            const Icon = icons[kind];
            return <Link href={href} key={href} role="option" id={`${listId}-${i}`} prefetch={false}
              aria-selected={i === active} tabIndex={-1} onMouseDown={event => event.preventDefault()} onClick={close}>
              <Icon size={16} aria-hidden /><span>{title}</span><small>{kind}</small>
            </Link>;
          })}
        </div>
        <div role="status" className={hits?.length ? "sr-only" : styles.searchMessage}>
          {hits === undefined ? "Searching…" : hits === null ? "Search unavailable. Try again." :
            hits.length ? `${hits.length} results` : "No matches. Try a product, task or format."}
        </div>
        {explore && active === -1 && <div className={styles.searchTip}>Press Enter to search artifacts with your filters.</div>}
      </div>}
    </form>
  </>;
}
