"use client";

import { useState, useSyncExternalStore } from "react";
import { Bookmark } from "lucide-react";
import styles from "./websites.module.css";

const key = "cad:saved-designs";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(key, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(key, notify);
  };
}

function read() {
  try { return localStorage.getItem(key) ?? "[]"; } catch { return "[]"; }
}

export function useBookmarks() {
  const stored = useSyncExternalStore(subscribe, read, () => "[]");
  let saved = new Set<string>();
  try { saved = new Set(JSON.parse(stored)); } catch { /* Ignore invalid storage. */ }
  return saved;
}

export default function BookmarkButton({ slug, brand, label }: { slug: string; brand: string; label?: boolean }) {
  const saved = useBookmarks();
  const [failed, setFailed] = useState(false);
  const checked = saved.has(slug);
  function toggle() {
    if (checked) saved.delete(slug);
    else saved.add(slug);
    try {
      localStorage.setItem(key, JSON.stringify([...saved]));
      setFailed(false);
      window.dispatchEvent(new Event(key));
    } catch { setFailed(true); }
  }
  const title = checked ? `Remove ${brand} from saved designs` : `Save ${brand} on this device`;
  return <>
    <button type="button" className={label ? styles.button : styles.icon} title={title}
      aria-label={title} aria-pressed={checked} onClick={toggle}>
      <Bookmark size={16} fill={checked ? "currentColor" : "none"} aria-hidden />
      {label && (checked ? "Saved" : "Save")}
    </button>
    {failed && <span role="alert" className={styles.warning}>Storage unavailable</span>}
  </>;
}
