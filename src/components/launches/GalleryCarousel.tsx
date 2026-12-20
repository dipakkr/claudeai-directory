"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { LaunchSection } from "./LaunchSection";
import styles from "./gallery-carousel.module.css";

interface GalleryCarouselProps {
  images: string[][];
  fallbackImages?: string[][];
  title: string;
  className?: string;
  section?: boolean;
  demos?: ReactNode[];
}

function GalleryStrip({ items }: { items: ReactNode[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(items.length > 1);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);

  function move(direction: number) {
    const el = track.current;
    if (!el) return;
    const limit = el.scrollWidth - el.clientWidth;
    const step = el.children[1] instanceof HTMLElement ? el.children[1].offsetLeft - (el.children[0] as HTMLElement).offsetLeft : el.clientWidth;
    if (direction > 0 && el.scrollLeft >= limit - 1) el.scrollTo({ left: 0 });
    else if (direction < 0 && el.scrollLeft <= 1) el.scrollTo({ left: limit });
    else el.scrollBy({ left: direction * step });
  }

  return <LaunchSection id="gallery" title="Gallery" count={items.length}>
    <div className={styles.slider}>
      {overflow && <button type="button" className={styles.arrow} aria-label="Previous media" aria-controls="launch-gallery-media" onClick={() => move(-1)}><ChevronLeft size={18} aria-hidden /></button>}
      <div className={styles.collection} id="launch-gallery-media" ref={track} role="group" aria-label="Launch media">
        {items}
      </div>
      {overflow && <button type="button" className={styles.arrow} aria-label="Next media" aria-controls="launch-gallery-media" onClick={() => move(1)}><ChevronRight size={18} aria-hidden /></button>}
    </div>
  </LaunchSection>;
}

export function GalleryCarousel({ images, fallbackImages = [], title, className, section = false, demos = [] }: GalleryCarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const available = (sources: string[]) => sources.filter(url => !failed.includes(url)).slice(0, 1);
  const uploads = images.flatMap(available);
  const slides = uploads.length ? uploads : fallbackImages.flatMap(available);
  if (!slides.length && !(section && demos.length)) return null;

  const current = Math.min(index, slides.length - 1);
  const move = (step: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((current + step + slides.length) % slides.length) * el.clientWidth });
  };
  const discard = (url: string) => {
    setFailed(previous => previous.includes(url) ? previous : [...previous, url]);
  };

  const screenshots = slides.map((image, i) => (
    <a key={image} href={image} target="_blank" rel="nofollow ugc noopener noreferrer"
      tabIndex={section || current === i ? 0 : -1} title="Open full-size screenshot">
      {/* eslint-disable-next-line @next/next/no-img-element -- launch screenshots are hosted by their makers */}
      <img src={image} alt={`${title} screenshot ${i + 1}`}
        loading={!section && i === 0 ? "eager" : "lazy"} referrerPolicy="no-referrer"
        onError={() => discard(image)}
        ref={img => { if (img?.complete && !img.naturalWidth) discard(image); }} />
      {section && <Expand size={18} aria-hidden />}
    </a>
  ));

  if (section) return <GalleryStrip items={[...demos, ...screenshots]} />;

  return (
    <section className={className} aria-label={`${title} gallery preview`}
      onKeyDown={event => {
        if (slides.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}>
      <div className={styles.slider}>
        {slides.length > 1 && <button type="button" className={styles.arrow} aria-label="Previous screenshot" onClick={() => move(-1)}><ChevronLeft size={16} aria-hidden /></button>}
        <div className={styles.track} ref={track}
        onScroll={({ currentTarget }) => {
          if (currentTarget.clientWidth) setIndex(Math.max(0, Math.round(currentTarget.scrollLeft / currentTarget.clientWidth)));
        }}>
          {screenshots}
        </div>
        {slides.length > 1 && <button type="button" className={styles.arrow} aria-label="Next screenshot" onClick={() => move(1)}><ChevronRight size={16} aria-hidden /></button>}
      </div>
      {slides.length > 1 && <span className={styles.counter} aria-live="polite" aria-atomic="true">{current + 1} / {slides.length}</span>}
    </section>
  );
}
