"use client";

import { useEffect, useRef } from "react";
import styles from "./home-hero.module.css";

// Sparse mosaic clusters leave breathing room around the hero content.
const clusters = [
  { start: 0, heights: [2, 3, 5, 4, 6, 4, 3, 2] },
  { start: 11, heights: [2, 4, 5, 7, 6, 4, 5, 3, 2] },
  { start: 25, heights: [2, 3, 5, 6, 8, 6, 5, 3, 2] },
  { start: 39, heights: [2, 4, 6, 5, 7, 5, 4, 2] },
  { start: 53, heights: [2, 3, 5, 4, 6, 4, 3, 2] },
];

export default function HeroBackdrop() {
  const backdrop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = backdrop.current;
    if (!element) return;
    let visible = false;
    const update = () => { element.dataset.active = String(visible && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  return <div ref={backdrop} className={styles.backdrop} aria-hidden="true">
    <svg viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" focusable="false">
      {clusters.flatMap(cluster => cluster.heights.flatMap((height, offset) => Array.from({ length: height }, (_, row) => {
        const column = cluster.start + offset;
        const seed = (column * 17 + row * 11) % 13;
        if (seed < 3) return null;
        const accent = seed === 5 || seed === 9;
        const size = seed % 3 === 0 ? 9 : 15;
        const phase = (Math.floor(column / 2) * 7 + Math.floor(row / 2) * 3) % 20;
        return <rect key={`${column}-${row}`} className={styles.brick} style={{ animationDelay: `${-phase - (row % 2) * 0.15}s` }}
          x={column * 26 + (row % 2) * 4} y={302 - row * 24} width={size} height={size} rx="2"
          fill={accent ? "hsl(var(--primary))" : "hsl(var(--foreground))"}
          opacity={(accent ? 0.09 : 0.035) * (1 - row / 10)} />;
      })))}
    </svg>
  </div>;
}
