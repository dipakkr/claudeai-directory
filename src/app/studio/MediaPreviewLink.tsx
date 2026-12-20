"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { StudioMedia } from "@/data/studio/catalog";
import MediaPreview from "./MediaPreview";
import { observePreview } from "@/lib/preview-observer";
import styles from "./media.module.css";

export default function MediaPreviewLink({ asset, motion, href, name, className, priority = false, children }: {
  asset: StudioMedia; motion?: StudioMedia; href: string; name: string;
  className?: string; priority?: boolean; children?: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const stopPreview = useRef<() => void>(() => {});
  const playbackError = useCallback(() => { stopPreview.current(); setPlaying(false); }, []);

  useEffect(() => {
    if (!motion || !container.current) return;
    const stop = observePreview(container.current, setPlaying);
    stopPreview.current = stop;
    return stop;
  }, [motion]);

  return <div ref={container} className={`${styles.previewTile} ${className ?? ""}`}>
    <Link prefetch={false} href={href} className={`${styles.previewLink} ${motion ? styles.videoPreviewLink : ""}`} aria-label={`Explore ${name}`}>
      <MediaPreview asset={asset} motion={motion} priority={priority} playback={playing} previewSeconds={5} onPlaybackError={playbackError}/>
      {children}
    </Link>
  </div>;
}
