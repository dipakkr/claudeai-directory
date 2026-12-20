"use client";

import { useEffect, useRef } from "react";
import styles from "./directory-index.module.css";

export const DIRECTORY_BATCH = 30;

/** Mounted only while there are more matches. Keep a manual path for keyboard
 * users and browsers without an observer. Both views already have the index. */
export default function ConnectorContinuation({
  visible, total, setVisible,
}: {
  visible: number;
  total: number;
  setVisible: React.Dispatch<React.SetStateAction<number>>;
}) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = end.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    let active = true;
    const observer = new IntersectionObserver(entries => {
      if (!active || !entries.some(entry => entry.isIntersecting)) return;
      if (target.contains(document.activeElement)) return;
      observer.disconnect();
      setVisible(count => count === visible ? count + DIRECTORY_BATCH : count);
    }, { rootMargin: "0px 0px 400px" });
    observer.observe(target);
    return () => { active = false; observer.disconnect(); };
  }, [visible, total, setVisible]);

  function showAll() {
    // Continue keyboard navigation at the first new item when this button leaves the DOM.
    const last = end.current?.previousElementSibling?.lastElementChild;
    setVisible(total);
    requestAnimationFrame(() => last?.nextElementSibling?.querySelector("a")?.focus());
  }

  return (
    <div ref={end} className={styles.more}>
      <button type="button" className="rounded-full border border-border px-4 py-2 text-sm hover:bg-muted focus-visible:outline-2" onClick={showAll}>
        Show all connectors
      </button>
    </div>
  );
}
