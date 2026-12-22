"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Gift, X, Zap } from "lucide-react";
import { activeOffers, deadlineInfo, localDeadline, offerProgress } from "@/app/claude-reset-tracker/history";
import styles from "./tracker-invite.module.css";

export function trackerInvitation() {
  const now = Date.now();
  const offers = activeOffers(now);
  if (!offers.length || document.hidden || document.activeElement !== document.body ||
      document.querySelector('[role="dialog"],[role="alertdialog"],dialog[open]')) return null;

  // Co-announced benefits share a date. An expired offer should never trigger a repeat.
  const key = "cad:tracker-invite";
  const latest = Math.max(...offers.map(item => Date.parse(item.date)));
  if (sessionStorage.getItem("cad_invitation_seen") || Number(localStorage.getItem(key)) >= latest) return null;
  localStorage.setItem(key, String(latest));
  sessionStorage.setItem("cad_invitation_seen", "1");
  return <TrackerInvite initialTime={now} />;
}

function TrackerInvite({ initialTime }: { initialTime: number }) {
  const [now, setNow] = useState(initialTime);
  const [open, setOpen] = useState(true);
  const offers = activeOffers(now);
  const visible = open && offers.length > 0;

  useEffect(() => {
    if (!visible) return;
    const update = () => setNow(Date.now());
    // Offer boundaries are on the minute. Refresh again when a sleeping tab resumes.
    const timer = window.setTimeout(update, 60000 - now % 60000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, [visible, now]);

  return <Dialog.Root open={visible} onOpenChange={setOpen}>
    <Dialog.Portal>
      <Dialog.Overlay className={styles.overlay} />
      <Dialog.Content className={styles.popup}>
        <Dialog.Close className={styles.close} aria-label="Close offers"><X size={18}/></Dialog.Close>
        <Dialog.Title className={styles.title}>Offers for Claude users</Dialog.Title>
        <Dialog.Description className="sr-only">Offers vary by plan. Check eligibility in the tracker.</Dialog.Description>
        <ul className={styles.list}>
          {offers.map((item, index) => {
            const reset = item.category === "Claimable reset";
            const Icon = reset ? Gift : Zap;
            return <li key={item.offer.key}>
              {index > 0 && <Icon size={18} aria-hidden/>}
              <h3>{item.name}</h3>
              <span className={styles.left}>
                {index === 0 && <span>{reset ? "Claimable on eligible plans" : "Applies automatically on eligible plans"}</span>}
                <span className="whitespace-nowrap">{offerProgress(item, now).label} left</span>
              </span>
              {reset && <div className={styles.deadline}>
                Use by <time dateTime={deadlineInfo(item)!.iso}>{localDeadline(item)}</time>
              </div>}
            </li>;
          })}
        </ul>
        <Link href="/claude-reset-tracker" prefetch={false} className={styles.link} onClick={() => setOpen(false)}>
          View reset tracker <ArrowRight size={17} aria-hidden/>
        </Link>
        <svg className={styles.winter} viewBox="0 0 440 94" aria-hidden="true" preserveAspectRatio="none">
          <defs><path id="offer-pine" d="M0 0l-9 20 5-2-10 20 6-2-11 23h38L8 36l6 2L4 18l5 2Z"/></defs>
          <path fill="#b14e24" d="M0 10Q205 103 440 17V94H0Z"/>
          <path fill="#81321b" d="M0 47Q109 26 440 70V94H0Z"/>
          <g fill="#401b12">
            <use href="#offer-pine" transform="translate(21 6)"/>
            <use href="#offer-pine" transform="translate(48 27) scale(.72)"/>
            <use href="#offer-pine" transform="translate(388 32) scale(.65)"/>
            <use href="#offer-pine" transform="translate(417 4)"/>
            <path d="M0 46Q200 95 440 43V94H0Z"/>
          </g>
        </svg>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
