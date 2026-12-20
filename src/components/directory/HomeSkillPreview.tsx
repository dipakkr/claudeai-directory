"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { track } from "@/lib/analytics";
import { observePreview } from "@/lib/preview-observer";
import type { featuredSkillSlides } from "./HomeHero";
import styles from "./home-hero.module.css";

export default function HomeSkillPreview({ slides }: { slides: ReturnType<typeof featuredSkillSlides> }) {
  const root = useRef<HTMLElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(false);
  const [manual, setManual] = useState(false);
  const [hovered, setHovered] = useState(false);
  const item = slides[index] ?? slides[0];
  const count = slides.length;
  const rotate = active && !manual && !hovered && count > 1;

  // The same viewport, visibility, reduced-motion and data-saving rules as the skill gallery.
  useEffect(() => {
    if (root.current) return observePreview(root.current, setActive);
  }, []);
  useEffect(() => {
    if (!rotate) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % count), 6500);
    return () => window.clearTimeout(timer);
  }, [rotate, index, count]);
  useEffect(() => {
    const video = player.current;
    if (!video || !active) return;
    // A blocked preview leaves its original poster and detail link available.
    void video.play().catch(() => {});
    return () => video.pause();
  }, [active, item.video]);

  // Let visitors keep a chosen example on screen once they start browsing.
  const move = (delta: number) => {
    setManual(true);
    setIndex(i => (i + delta + count) % count);
  };
  return (
    <section ref={root} className={styles.slideshow} aria-label="Featured skills" aria-roledescription="carousel"
      onPointerEnter={event => setHovered(event.pointerType === "mouse")} onPointerLeave={() => setHovered(false)}
      onFocus={() => setManual(true)}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      {count > 1 && <div className={styles.slideControls}>
        <button type="button" aria-label="Previous skill" onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden /></button>
        <button type="button" aria-label="Next skill" onClick={() => move(1)}><ChevronRight size={17} aria-hidden /></button>
      </div>}
      <Link className={styles.slide} href={item.href} prefetch={false} data-layout={item.layout}
        aria-label={`View skill, ${item.title}`} onClick={() => track("home_skill_opened", { resource_id: item.slug })}
        onTouchStart={event => {
          const finger = event.touches[0];
          touch.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const from = touch.current;
          touch.current = null;
          if (!from) return;
          const finger = event.changedTouches[0];
          const dx = finger.clientX - from.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(finger.clientY - from.y) * 1.5) move(dx < 0 ? 1 : -1);
        }}>
        <span className={styles.art} key={item.href}>
          {/* eslint-disable-next-line @next/next/no-img-element -- use existing responsive WebP derivatives */}
          <img src={item.image} srcSet={item.srcSet} alt={item.alt} fetchPriority={index === 0 ? "high" : "auto"}
            sizes="(max-width: 720px) 100vw, (min-width: 1440px) 520px, 40vw" />
          {active && item.video && <video ref={player} muted playsInline preload="none" aria-hidden="true"
            src={item.video} poster={item.image} onError={event => { event.currentTarget.hidden = true; }} />}
        </span>
      </Link>
      <span className="sr-only" aria-live={rotate ? "off" : "polite"} aria-atomic="true">
        {item.title}, {index + 1} of {count}
      </span>
    </section>
  );
}
