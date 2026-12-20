"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UsersRound, X } from "lucide-react";
import { describePulseEvent, pulseEventAge, type PulseEvent } from "@/lib/pulse-ticker";
import styles from "./home-pulse.module.css";

/** Show each real activity once per page visit, with quiet gaps between notices. */
export default function CommunityActivityToast({ events }: { events: PulseEvent[] }) {
  const seen = useRef(new Set<string>());
  const [notice, setNotice] = useState<{ event: PulseEvent; shownAt: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const showNext = () => {
      if (document.hidden) return;
      const event = events.find((item) => !seen.current.has(JSON.stringify(item)));
      if (!event) return;
      seen.current.add(JSON.stringify(event));
      setNotice({ event, shownAt: Date.now() });
      setVisible(true);
    };
    let timer: number;
    const tick = () => {
      showNext();
      timer = window.setTimeout(tick, 20000);
    };
    timer = window.setTimeout(tick, seen.current.size ? 20000 : 5000);
    return () => window.clearTimeout(timer);
  }, [events, paused]);

  useEffect(() => {
    if (!notice || paused) return;
    const timeout = window.setTimeout(() => setVisible(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [notice, paused]);

  if (!notice) return null;
  const event = { ...notice.event, source: "real" as const };
  const { who, verb, what } = describePulseEvent(event);
  return (
    <aside className={styles.toast} data-visible={visible} aria-label="Community activity" aria-hidden={!visible} inert={!visible}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}>
      <span className={styles.toastIcon}><UsersRound size={14} aria-hidden="true" /></span>
      <div className={styles.toastBody} role="status" aria-live="polite" aria-atomic="true">
        {visible && <Link href={event.href}>
          <span className={styles.toastMessage}><strong>{who}</strong> {verb}{what && <> {what}</>}</span>
          <span className={styles.toastMeta}>{pulseEventAge(event, notice.shownAt)}</span>
        </Link>}
      </div>
      <button type="button" className={styles.toastClose} aria-label="Dismiss community activity" onClick={() => { setVisible(false); setPaused(false); }}><X size={14} aria-hidden="true" /></button>
    </aside>
  );
}
