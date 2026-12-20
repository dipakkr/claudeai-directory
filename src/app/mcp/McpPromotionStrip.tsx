"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import type { PromotedServer } from "@/data/mcp-promotions";
import styles from "./promotion-strip.module.css";

export default function McpPromotionStrip({ servers }: { servers: PromotedServer[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [first, setFirst] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const resumeTimer = useRef<number | undefined>(undefined);
  const auto = overflow && !reduced && !paused;

  function pauseForGesture() {
    window.clearTimeout(resumeTimer.current);
    setPaused(true);
  }

  function resumeAfterGesture() {
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 2400);
  }

  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setOverflow(node.scrollWidth > node.clientWidth + 1));
    observer.observe(node);
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    visibility.observe(node);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(motion.matches);
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      window.clearTimeout(resumeTimer.current);
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener("change", updateMotion);
    };
  }, [servers.length]);

  // Recycle fully departed entries before paint. Each server stays a single
  // reachable link, including for keyboard and screen reader navigation.
  const remainder = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (list.current && remainder.current !== null) {
      list.current.scrollLeft = remainder.current;
      remainder.current = null;
    }
  }, [first]);

  useEffect(() => {
    const node = list.current;
    if (!node || !auto || !inView || hover || focus) return;
    let frame: number;
    let last = performance.now();
    let offset = node.scrollLeft;
    function advance(now: number) {
      if (!node?.firstElementChild) return;
      const width = node.firstElementChild.getBoundingClientRect().width;
      offset += Math.max(0, Math.min(64, now - last)) * .032;
      last = now;
      if (width && offset >= width) {
        const count = Math.floor(offset / width);
        offset -= count * width;
        remainder.current = offset;
        setFirst(i => (i + count) % servers.length);
      } else {
        node.scrollLeft = offset;
      }
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [auto, inView, hover, focus, servers.length]);

  if (!servers.length) return null;
  return (
    <section className={styles.strip} aria-label="Sponsored MCP servers">
      <div className={styles.inner} onBlur={() => setFocus(false)}
        onFocus={({ target }) => {
          setFocus(target.matches(":focus-visible") || target.tagName === "A");
          if (target.tagName === "A" && !target.matches(":active")) {
            target.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "instant" });
          }
        }}>
        <span className={styles.label}>Sponsored</span>
        <ul className={styles.list} id="promoted-servers" ref={list}
          data-auto={auto}
          onPointerEnter={event => { if (event.pointerType === "mouse") setHover(true); }}
          onPointerLeave={() => setHover(false)}
          onTouchStart={pauseForGesture}
          onTouchEnd={resumeAfterGesture}
          onTouchCancel={resumeAfterGesture}
          onWheel={event => {
            if (event.deltaX || event.shiftKey) {
              pauseForGesture();
              resumeAfterGesture();
            }
          }}>
          {[...servers.slice(first), ...servers.slice(0, first)].map(({ name, href, iconUrl, task }) => (
            <li key={href}>
              <Link href={href} prefetch={false} rel="sponsored" title={`${name} · ${task}`}>
                {iconUrl?.startsWith("/logos/mcp/") ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small local catalog logos
                  <img src={iconUrl} alt="" width={32} height={32} />
                ) : <span className={styles.initial} aria-hidden>{name[0]}</span>}
                <span className={styles.info}><strong>{name}</strong><span>{task}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
