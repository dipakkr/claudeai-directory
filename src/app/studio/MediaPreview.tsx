"use client";

import { useEffect, useRef, useState } from "react";
import { mediaImage, type StudioMedia } from "@/data/studio/media-types";
import styles from "./media.module.css";

export default function MediaPreview({ asset, motion, priority = false, large = false, playback, previewSeconds, onPlaybackError }: { asset: StudioMedia; motion?: StudioMedia; priority?: boolean; large?: boolean; playback?: boolean; previewSeconds?: number; onPlaybackError?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const still = mediaImage(asset);
  const images = asset.files.filter(file => file.mime === "image/webp" && file.width);
  const active = playback ?? playing;
  useEffect(() => {
    const element = video.current;
    if (!active || !element) return;
    element.querySelectorAll("source").forEach(source => {
      const url = source.dataset.src;
      if (url) source.setAttribute("src", url);
    });
    let disposed = false;
    void element.play().catch((error: DOMException) => {
      if (!disposed && error.name !== "AbortError") onPlaybackError?.();
    });
    return () => {
      disposed = true;
      element.pause();
      element.removeAttribute("src");
      element.querySelectorAll("source").forEach(source => source.removeAttribute("src"));
      element.load();
    };
  }, [active, onPlaybackError]);
  function start() {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (playback === undefined && motion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData) setPlaying(true);
  }
  function stop() { if (playback === undefined) { video.current?.pause(); setPlaying(false); } }
  return <span className={`${styles.media} ${asset.id.startsWith("avatar-") ? styles.character : ""}`} onPointerEnter={event => { if (event.pointerType === "mouse") start(); }} onPointerLeave={stop}>
    {/* Responsive derivatives are generated before publishing, so no second image transcode is needed. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={still.url} srcSet={images.map(file => `${file.url} ${file.width}w`).join(", ")} sizes={large ? "(max-width: 900px) 100vw, 50vw" : "(min-width: 1280px) calc((100vw - 340px) / 4), (min-width: 1101px) calc((100vw - 318px) / 3), (min-width: 761px) calc((100vw - 252px) / 2), (min-width: 640px) calc((100vw - 54px) / 2), calc(100vw - 36px)"} width={still.width} height={still.height} alt={asset.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
    {motion && (playback ?? playing) && <video ref={video} className={styles.loop} autoPlay={playback ?? true} muted loop playsInline preload="none" poster={still.url} aria-hidden="true" onTimeUpdate={event => { if (previewSeconds && event.currentTarget.currentTime >= previewSeconds) event.currentTarget.currentTime = 0; }} onError={() => { stop(); onPlaybackError?.(); }}>{motion.files.filter(file => file.role !== "full" && (file.mime === "video/webm" || file.mime === "video/mp4")).sort((a,b) => a.mime === b.mime ? 0 : a.mime === "video/webm" ? -1 : 1).map(file => <source key={file.url} src={file.url} data-src={file.url} type={file.mime} />)}</video>}
  </span>;
}
