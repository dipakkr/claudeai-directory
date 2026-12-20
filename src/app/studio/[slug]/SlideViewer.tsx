"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Pause, Play } from "lucide-react";
import type { SlideDeck, SkillDocument } from "@/data/studio/catalog";
import { mediaImage, type StudioMedia } from "@/data/studio/media-types";
import { updateExample } from "./example-link";
import styles from "./slide-viewer.module.css";

const INTERVAL = 3000;
function subscribeMotion(onChange: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}
function allowsAutoplay() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData;
}
function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
const pageIsVisible = () => document.visibilityState === "visible";
const serverSnapshot = () => false;

function DeckPlayer({ media, deck, documents, children }: { media: Record<string, StudioMedia>; deck: SlideDeck; documents: readonly SkillDocument[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<"auto" | "play" | "pause">("auto");
  const [ready, setReady] = useState("");
  const [inView, setInView] = useState(true);
  const container = useRef<HTMLDivElement>(null);
  const autoplayAllowed = useSyncExternalStore(subscribeMotion, allowsAutoplay, serverSnapshot);
  const pageVisible = useSyncExternalStore(subscribeVisibility, pageIsVisible, serverSnapshot);
  const playing = deck.slides.length > 1 && (mode === "play" || (mode === "auto" && autoplayAllowed));
  const asset = media[deck.slides[index]];
  const file = mediaImage(asset);
  const next = mediaImage(media[deck.slides[(index + 1) % deck.slides.length]]);
  const sources = asset.files.filter(item => item.mime === "image/webp" && item.width);
  const viewer = documents.find(document => document.format === "html");
  function imageRef(node: HTMLImageElement | null) {
    // Cached images can finish before React attaches its load listener.
    if (node?.complete && node.naturalWidth > 0) setReady(asset.id);
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !pageVisible || !inView || ready !== asset.id) return;
    const timer = window.setInterval(() => setIndex(value => (value + 1) % deck.slides.length), INTERVAL);
    return () => window.clearInterval(timer);
  }, [playing, pageVisible, inView, ready, asset.id, deck.slides.length]);

  function goTo(value: number) {
    setMode("pause");
    setIndex((value + deck.slides.length) % deck.slides.length);
  }
  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    // Controls retain their native key behavior.
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") { event.preventDefault(); goTo(index + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); goTo(index - 1); }
    if (event.key === "Home") { event.preventDefault(); goTo(0); }
    if (event.key === "End") { event.preventDefault(); goTo(deck.slides.length - 1); }
    if (event.key === " ") { event.preventDefault(); setMode(playing ? "pause" : "play"); }
  }

  return <div ref={container} className={styles.player}>
    <div className={styles.controls} role="group" aria-label="Slideshow controls">
      <button type="button" aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setMode(playing ? "pause" : "play")} disabled={deck.slides.length < 2}>
        {playing ? <Pause size={16} aria-hidden="true"/> : <Play size={16} aria-hidden="true"/>}
      </button>
      <span className={styles.counter} aria-live={playing ? "off" : "polite"}>Slide {index + 1} of {deck.slides.length}</span>
      <button type="button" aria-label="Previous slide" onClick={() => goTo(index - 1)} disabled={deck.slides.length < 2}><ChevronLeft size={18} aria-hidden="true"/></button>
      <button type="button" aria-label="Next slide" onClick={() => goTo(index + 1)} disabled={deck.slides.length < 2}><ChevronRight size={18} aria-hidden="true"/></button>
    </div>
    <div className={styles.stage} role="group" aria-roledescription="slide player" aria-label={`${deck.title}. Use arrow keys to change slides and space to play or pause.`} tabIndex={0} onKeyDown={handleKey} onFocus={() => setMode("pause")}>
      {/* These are reviewed captures of every slide, served as responsive derivatives. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imageRef} key={asset.id} className={styles.slide} src={file.url} srcSet={sources.map(item => `${item.url} ${item.width}w`).join(", ")} sizes="(max-width: 900px) 100vw, 55vw" width={file.width} height={file.height} alt={asset.alt} fetchPriority="high" onLoad={() => setReady(asset.id)} onError={() => setMode("pause")} />
    </div>
    {/* Preload only the next slide; the complete deck does not download on entry. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className={styles.preload} src={next.url} alt="" aria-hidden="true" />
    {children}
    <div className={styles.caption}><h2>{deck.title}</h2>{deck.brief && <p>{deck.brief}</p>}
      {documents.length > 0 && <div className={styles.downloads}>
        {viewer && <a className={styles.openViewer} href={viewer.href} target="_blank" rel="noopener noreferrer" onClick={() => setMode("pause")}>View slides <ArrowUpRight size={15} aria-hidden="true"/><span className="sr-only"> (opens in a new tab)</span></a>}
        {documents.map(document => <a key={document.href} href={document.href} download><Download size={14} aria-hidden="true"/>{document.format === "pptx" ? "PowerPoint" : "Download HTML"}</a>)}
      </div>}
    </div>
  </div>;
}

export default function SlideViewer({ media, decks, initial, documents = [] }: { media: Record<string, StudioMedia>; decks: SlideDeck[]; initial?: string; documents?: readonly SkillDocument[] }) {
  const [selected, setSelected] = useState(() => Math.max(0, decks.findIndex(deck => deck.assetId === initial || (initial && deck.slides.includes(initial)))));
  const deck = decks[selected];
  if (!deck) return null;
  return <section className={styles.viewer} aria-label="Presentation viewer">
    <DeckPlayer media={media} key={deck.assetId} deck={deck} documents={documents.filter(document => document.label === deck.title && ["html", "pptx"].includes(document.format))}>
      {decks.length > 1 && <div className={styles.deckTiles} role="group" aria-label="Choose an example deck">{decks.map((item, index) => {
        const cover = mediaImage(media[item.assetId]);
        return <button key={item.assetId} type="button" className={styles.deckTile} aria-label={`Deck ${index + 1}: ${item.title}`} aria-pressed={selected === index} onClick={() => { setSelected(index); updateExample(item.assetId); }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover.url} width={cover.width} height={cover.height} alt="" loading="lazy"/>
          <span>Deck {index + 1}</span>
        </button>;
      })}</div>}
    </DeckPlayer>
  </section>;
}
