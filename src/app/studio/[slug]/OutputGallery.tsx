"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, Play, X, ZoomIn, ZoomOut } from "lucide-react";
import type { SkillExample } from "@/data/studio/catalog";
import CopySkillText from "./CopySkillText";
import MediaPreview from "../MediaPreview";
import { mediaImage, type StudioMedia } from "@/data/studio/media-types";
import { updateExample } from "./example-link";
import styles from "../media.module.css";

function InlineVideo({ asset }: { asset: StudioMedia }) {
  const video = useRef<HTMLVideoElement>(null);
  const fullFilm = asset.files.find(file => file.role === "full" && file.mime.startsWith("video/"));
  const sources = fullFilm ? [fullFilm] : asset.files.filter(file => file.mime.startsWith("video/"));

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData) {
      void video.current?.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
    }
  }, []);

  return <video ref={video} controls muted loop playsInline preload="metadata" poster={mediaImage(asset).url} aria-label={asset.alt}>
    {sources.map(file => <source key={file.url} src={file.url} type={file.mime} />)}
  </video>;
}

function ShareCrops({ asset }: { asset: StudioMedia }) {
  const image = asset.files.find(file => file.mime === "image/webp" && (file.width ?? 0) >= 400) ?? mediaImage(asset);
  return <details className={styles.exampleCaption}>
    <summary><span>Check small link previews</span><span>Wide and square <ChevronRight size={14} aria-hidden="true" /></span></summary>
    <div>
      <p>Designed for wide links. The square crop cuts into the headline, so rearrange the text and subject for a square placement. These previews simulate center cropping.</p>
      <div className={styles.shareCrops}>
        {[[200, 105], [105, 105]].map(([width, height]) => <figure key={width}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Reuse the existing local preview at the displayed crop size. */}
          <img src={image.url} style={{ width, height, objectFit: "cover" }} alt={asset.alt} loading="lazy" />
          <figcaption>{width} × {height} px</figcaption>
        </figure>)}
      </div>
    </div>
  </details>;
}

export default function OutputGallery({ media, specs, directory = false, ids, motionId, initial, examples = [], shareCrops = false }: { media: Record<string, StudioMedia>; specs?: string; directory?: boolean; ids: string[]; motionId?: string; initial?: string; examples?: SkillExample[]; shareCrops?: boolean }) {
  const motion = motionId ? media[motionId] : undefined;
  const motionExamples = examples.filter(item => item.motionId);
  const items = motionExamples.length ? motionExamples.map(item => item.motionId!) : [...(motion ? [motion.id] : []), ...ids.filter(id => id !== motion?.id)];
  const initialId = motionExamples.find(item => item.assetId === initial)?.motionId ?? initial;
  const [selected, setSelected] = useState(initialId && items.includes(initialId) ? initialId : items[0]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const gallery = useRef<HTMLDivElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const selectedIndex = items.indexOf(selected);
  const asset = media[selected];
  const watching = asset.kind === "video";
  const gif = asset.files.find(file => file.mime === "image/gif");
  const film = asset.files.find(file => file.role === "full" && file.mime === "video/mp4");
  const example = examples.find(item => item.assetId === selected || item.motionId === selected);

  const dimensions = `${asset.width} × ${asset.height}`;
  // Keep export notes separate when the selected preview has a different size.
  const combineSpecs = example && specs?.includes(dimensions);

  function select(id: string) {
    setSelected(id);
    setZoom(false);
    if (directory) updateExample(motionExamples.find(item => item.motionId === id)?.assetId ?? id);
  }

  function move(direction: number) {
    select(items[(selectedIndex + direction + items.length) % items.length]);
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    // Keep text editing, native video seeking and modified browser shortcuts intact.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        (event.target as HTMLElement).closest('input, textarea, select, video, [contenteditable="true"]')) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") select(items[0]);
    else if (event.key === "End") select(items[items.length - 1]);
    else move(event.key === "ArrowRight" ? 1 : -1);
  }

  useEffect(() => {
    const strip = thumbnails.current;
    const active = strip?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!strip || !active) return;
    if (strip.contains(document.activeElement)) active.focus({ preventScroll: true });
    const bounds = strip.getBoundingClientRect();
    const button = active.getBoundingClientRect();
    if (button.top < bounds.top + 4) strip.scrollTop += button.top - bounds.top - 4;
    else if (button.bottom > bounds.bottom - 4) strip.scrollTop += button.bottom - bounds.bottom + 4;
    // Scroll only the filmstrip, never the page or its sticky summary.
    if (button.left < bounds.left + 12) strip.scrollLeft += button.left - bounds.left - 12;
    else if (button.right > bounds.right - 12) strip.scrollLeft += button.right - bounds.right + 12;
  }, [selected]);

  const arrows = items.length > 1 && <>
    <button type="button" aria-label="Previous output" onClick={() => move(-1)}><ChevronLeft size={18}/></button>
    <button type="button" aria-label="Next output" onClick={() => move(1)}><ChevronRight size={18}/></button>
  </>;
  const position = [selectedIndex + 1, items.length].map(n => String(n).padStart(2, "0")).join(" / ");
  const openImage = directory && !watching;
  return <div className={`${styles.gallery} ${directory ? styles.showcase : ""}`} ref={gallery} tabIndex={0} role="region" aria-label={items.length > 1 ? "Output gallery. Use left and right arrow keys to browse." : "Output preview"} onKeyDown={navigate}>
    <div className={`${styles.gallerySurface} ${watching ? asset.width > asset.height ? styles.landscapeSurface : "" : styles.imageSurface}`} style={{ "--output-aspect": `${asset.width} / ${asset.height}`, "--preview-image": `url("${mediaImage(asset).url}")` } as CSSProperties} onClick={event => { if (!(event.target as HTMLElement).closest('video')) gallery.current?.focus({ preventScroll: true }); }}>{watching ? <InlineVideo key={asset.id} asset={asset} /> : <MediaPreview asset={asset} priority large />}
      {openImage && <button type="button" className={styles.expand} aria-label="Expand image" onClick={event => { event.stopPropagation(); dialog.current?.showModal(); }}>
        <Maximize2 size={16} aria-hidden />
      </button>}
    </div>
    {(!directory || items.length > 1) && <div className={styles.thumbs} ref={thumbnails} role="group" aria-label="Choose an output">{items.map((id, index) => <button key={id} type="button" title={examples.find(item => item.assetId === id || item.motionId === id)?.title ?? media[id].alt} aria-label={media[id].kind === "video" ? `Play output video${motionExamples.length ? ` ${index + 1}: ${media[id].alt}` : ""}` : `View image ${index + (motion ? 0 : 1)}: ${media[id].alt}`} aria-pressed={selected === id} onClick={() => select(id)}>
      <MediaPreview asset={media[id]} priority={index < 5} />
      {media[id].kind === "video" && <span className={styles.videoBadge}><Play size={12} fill="currentColor" aria-hidden="true" /> {motionExamples.length ? index + 1 : "Video"}</span>}
      {media[id].kind !== "video" && <span className={styles.thumbNumber} aria-hidden="true">{index + 1}</span>}
    </button>)}</div>}
    <div className={styles.galleryToolbar}>
      <span className={styles.galleryPosition} role="status" aria-live="polite">{directory && example ? example.title : watching ? "Video" : "Image"}{items.length > 1 && <span>{position}</span>}</span>
      <div className={styles.galleryNavigation}>
        {!watching && !directory && <a href={mediaImage(asset).url} target="_blank" rel="noopener noreferrer">View full image <ArrowUpRight size={14}/></a>}
        {watching && (example?.gifHref || gif) && <a href={example?.gifHref ?? gif?.url} download>{example?.gifHref ? "Download GIF" : "Preview GIF"} <ArrowUpRight size={14}/></a>}
        {watching && example?.emailGifHref && <a href={example.emailGifHref} download>Email GIF <ArrowUpRight size={14}/></a>}
        {watching && example?.motionId && film && <a href={film.url} download>MP4 <ArrowUpRight size={14}/></a>}
        {arrows}
      </div>
    </div>
    {shareCrops && !watching && <ShareCrops asset={asset} />}
    {example && <details className={styles.exampleCaption} key={selected}>
      <summary>
        <span>{directory ? "About this example" : example.title}</span>
        <span>{directory ? (combineSpecs ? specs : dimensions) : "About this example"} <ChevronRight size={14} aria-hidden="true" /></span>
      </summary>
      <div><p>{example.brief}</p><strong>How to use this output</strong><p>{example.usage}</p>{example.invocation && <details className={styles.exampleRequest}><summary>Try this example</summary><p>Use this request as a starting point. Adapt the product, inputs and requirements to your brief.</p><pre>{example.invocation}</pre>{directory && <CopySkillText request={example.invocation} />}</details>}</div>
    </details>}
    {specs && !combineSpecs && <p className={styles.outputSpecs}>{specs}</p>}
    {openImage && <dialog ref={dialog} className={styles.lightbox} onClose={() => setZoom(false)} aria-label="Full image preview">
      <div className={styles.lightboxTools}>
        <span role="status">{items.length > 1 && position}</span>
        <div className={styles.galleryNavigation}>
          {arrows}
          <button type="button" aria-label={zoom ? "Fit image" : "Zoom in"} onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut size={18}/> : <ZoomIn size={18}/>}</button>
          <a href={mediaImage(asset).url} target="_blank" rel="noopener noreferrer">Open image <ArrowUpRight size={14}/></a>
          <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}><X size={18}/></button>
        </div>
      </div>
      <div className={styles.fullImage} data-zoom={zoom} key={selected}>
        {/* Reuse the published full-size derivative when the viewer opens. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" src={mediaImage(asset).url} width={asset.width} height={asset.height} alt={asset.alt}/>
      </div>
    </dialog>}
  </div>;
}
