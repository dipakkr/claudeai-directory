"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";
import styles from "./guide.module.css";

export default function GuideVideoLink({ videoId, title, seconds = 0, label, className, children }: {
  videoId: string;
  title: string;
  seconds?: number;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const watch = `https://www.youtube.com/watch?v=${videoId}${seconds ? `&t=${seconds}s` : ""}`;

  return <>
    <a href={watch} className={className} aria-label={label} aria-haspopup="dialog"
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
        event.preventDefault();
        dialog.current.showModal();
        setPlaying(true);
      }}>
      {children}
    </a>
    <dialog ref={dialog} aria-label={title} className={styles.player}
      onClose={() => setPlaying(false)}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className={styles.playerBar}>
        <button type="button" aria-label="Close video" onClick={() => dialog.current?.close()}><X size={20} aria-hidden /></button>
        <a href={watch} target="_blank" rel="noopener noreferrer">Open on YouTube <ArrowUpRight size={14} aria-hidden /></a>
      </div>
      {playing && <iframe title={title}
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&start=${seconds}`}
        referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />}
    </dialog>
  </>;
}
