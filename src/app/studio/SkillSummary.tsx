"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./detail.module.css";

export default function SkillSummary({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    // A tall offer can scroll to its bottom before sticking. All controls stay
    // reachable on short desktop screens without a second scrollbar.
    const position = () => element.style.setProperty("--summary-top", `${Math.min(92, window.innerHeight - element.getBoundingClientRect().height - 24)}px`);
    const observer = new ResizeObserver(position);
    observer.observe(element);
    window.addEventListener("resize", position);
    position();
    return () => { observer.disconnect(); window.removeEventListener("resize", position); };
  }, []);
  return <section ref={panel} className={styles.summary} aria-label="Skill summary">{children}</section>;
}
