"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSponsor } from "@/data/hero-sponsors";
import type { HeroSlide } from "./DirectoryHero";
import styles from "./directory-hero.module.css";

type Props = { label: string; slides: HeroSlide[]; integrated?: boolean; sponsor?: HeroSponsor };
const pad = (n: number) => String(n).padStart(2, "0");

export default function HeroSpotlight({ label, slides, sponsor, integrated }: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState(0);
  const [failedCover, setFailedCover] = useState("");
  const paid = sponsor && sponsor.image !== failedCover ? sponsor : undefined;
  const items = paid ? [paid, ...slides] : slides;
  const active = position < items.length ? position : 0;
  const item: HeroSlide | undefined = items[active];
  if (!item) return null;
  const sponsored = item === paid;
  const link = sponsored ? { target: "_blank", rel: "sponsored noopener noreferrer" } : {};
  const move = (delta: number) => setPosition((active + items.length + delta) % items.length);

  return (
    <section className={styles.spotlight} data-integrated={integrated || undefined} aria-label={`Featured in ${label}`} aria-roledescription="carousel"
      onKeyDown={event => {
        if (items.length < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <div className={styles.feature} data-cover={item.image ? "image" : "graphic"}>
        {integrated && item.image && <div key={item.image} aria-hidden="true" className={styles.ambient} style={{ backgroundImage: `url("${item.image}")` }} />}
        <div className={styles.demo} key={item.href}
          onTouchStart={event => {
            const finger = event.touches[0];
            start.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
          }}
          onTouchCancel={() => { start.current = null; }}
          onTouchEnd={event => {
            const from = start.current;
            start.current = null;
            if (!from || items.length < 2) return;
            const finger = event.changedTouches[0];
            const dx = finger.clientX - from.x;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(finger.clientY - from.y) * 1.6) move(dx < 0 ? 1 : -1);
          }}>
          {item.image ? (
            /* eslint-disable-next-line @next/next/no-img-element -- use the selected, pre-sized poster only */
            <img alt="" width={1100} height={550} src={item.image} fetchPriority="high"
              onError={sponsored && paid ? () => setFailedCover(paid.image) : undefined} />
          ) : item.visual}
          {sponsored && <span className={styles.sponsor}>Sponsored</span>}
          <Link href={item.href} {...link} tabIndex={-1} aria-hidden="true" prefetch={false} />
        </div>
        <div className={styles.caption}>
          <Link href={item.href} {...link} aria-live="polite" aria-atomic="true" prefetch={false}>
            <span><span className="sr-only">{active + 1} of {items.length}. </span>{sponsored && <span className="sr-only">Sponsored · </span>}{item.title}</span>
            <ArrowUpRight size={15} aria-hidden />
          </Link>
          {items.length > 1 && <div className={styles.controls}>
            <span aria-hidden="true">{pad(active + 1)} / {pad(items.length)}</span>
            <button type="button" aria-label="Previous featured example" onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden /></button>
            <button type="button" aria-label="Next featured example" onClick={() => move(1)}><ChevronRight size={17} aria-hidden /></button>
          </div>}
        </div>
      </div>
    </section>
  );
}
