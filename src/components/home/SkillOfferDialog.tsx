"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Gift, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSignIn } from "@/components/auth/SignInDialog";
import { useAuth } from "@/lib/auth";
import { activeSkillOffer, offerDeadline, usePublicPrices } from "@/app/studio/useSkillPrices";
import { offerEvent } from "@/lib/member-attribution";
import { track } from "@/lib/analytics";
import styles from "./skill-offer.module.css";

const seen = new Set<string>();

export default function SkillOfferDialog({ manual = false }: { manual?: boolean }) {
  const config = usePublicPrices();
  const offer = activeSkillOffer(config);
  const { isAuthenticated, isLoading, viewOnly, viewExpired } = useAuth();
  if (manual && (!config || isLoading)) return <span aria-hidden="true" className="mt-4 h-10 w-[196px]" />;
  if (!offer || isLoading || viewOnly || viewExpired) return null;
  return <Offer manual={manual} key={offer.end} {...offer} signedIn={isAuthenticated} />;
}

function Offer({ end, all, signedIn, manual }: { manual: boolean; end: number; all: boolean; signedIn: boolean }) {
  const { requireAuth } = useSignIn();
  const router = useRouter();
  const [remaining, setRemaining] = useState(0);
  const flow = useRef<string | undefined>(undefined);
  const open = remaining > 0;

  function explore() {
    if (Date.now() < end) track("skill_offer_explored", { offer_end: end });
    if (manual) {
      document.getElementById("collection")?.scrollIntoView({ block: "start" });
      return;
    }
    router.push("/skills");
  }

  function claim() {
    setRemaining(0);
    if (Date.now() >= end) return;
    if (signedIn) return explore();
    offerEvent("claim", flow.current);
    track("skill_offer_sign_in_clicked", { offer_end: end });
    void requireAuth("claim free skill downloads", explore, { afterOnboarding: true, offerFlow: flow.current });
  }

  useEffect(() => {
    if (manual) return;
    const key = `cad:skill-offer:${end}`;
    const show = window.setTimeout(() => {
      if (seen.has(key) || document.hidden || document.activeElement !== document.body ||
          document.querySelector('[role="dialog"],[role="alertdialog"],dialog[open]')) return;
      const seconds = Math.ceil((end - Date.now()) / 1000);
      if (seconds <= 0) return;
      try { if (sessionStorage.getItem("cad_invitation_seen")) return; } catch { /* Storage unavailable. */ }
      try {
        if (localStorage.getItem(key)) return;
        localStorage.setItem(key, "seen");
      } catch { /* Fall back to once per page session. */ }
      seen.add(key);
      try { sessionStorage.setItem("cad_invitation_seen", "1"); } catch { /* Storage unavailable. */ }
      setRemaining(seconds);
      if (!signedIn) flow.current = offerEvent("view");
      track("skill_offer_viewed", { offer_end: end });
    }, 5000);
    return () => window.clearTimeout(show);
  }, [end, signedIn, manual]);
  useEffect(() => {
    if (!open) return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [end, open]);

  const units = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  return <Dialog.Root open={open} onOpenChange={next => {
    if (!next) { setRemaining(0); track("skill_offer_dismissed", { offer_end: end }); }
  }}>
    {manual && <Dialog.Trigger asChild>
      <button type="button" className="mt-4 inline-flex min-h-10 w-[196px] justify-center items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 text-sm font-medium text-foreground hover:bg-primary/20"
        onClick={() => {
          const seconds = Math.ceil((end - Date.now()) / 1000);
          if (seconds <= 0) return;
          setRemaining(seconds);
          if (!signedIn) flow.current = offerEvent("view");
          track("skill_offer_viewed", { offer_end: end, source: "skills" });
        }}>
        <Gift size={16} className="text-primary" aria-hidden />
        {signedIn ? "Explore free skills" : "Claim free skills"} <ArrowRight size={15} aria-hidden />
      </button>
    </Dialog.Trigger>}
    <Dialog.Portal>
      <Dialog.Overlay className={styles.shade}/>
      <Dialog.Content className={styles.offer}>
        <Dialog.Close className={styles.close} aria-label="Close offer"><X size={19}/></Dialog.Close>
        <div aria-hidden="true" className={styles.clock}>{units.map((unit, i) =>
          <span key={i}><strong>{String(unit).padStart(2, "0")}</strong>{["d", "h", "m", "s"][i]}</span>)}</div>
        <div className={styles.label}><span aria-hidden="true">✦</span> A Christmas gift <span aria-hidden="true">✦</span></div>
        <Dialog.Title className={styles.title}>Free agent skills</Dialog.Title>
        <Dialog.Description className={styles.terms}>
          {signedIn ? "Download" : "Sign in to download"} {all ? "any individual skill" : "eligible skills"} for free.<br/>
          {manual && signedIn && <>Open a free skill and choose Download ZIP.<br/></>}
          Ends <time dateTime={new Date(end).toISOString()}>{offerDeadline(end)}</time>.
        </Dialog.Description>
        <button type="button" className={styles.explore} onClick={claim}>
          {signedIn ? (manual ? "Choose a skill" : "Explore skills") : "Sign in to claim"} <ArrowRight size={19} aria-hidden/>
        </button>
        <p className={styles.fine}>Packs and subscriptions are separate.</p>
        <svg className={styles.stars} aria-hidden="true" viewBox="0 0 720 440" preserveAspectRatio="none">
          <defs><path id="cad-star" d="M0 -10Q1 0 8 0Q1 1 0 10Q-1 1 -8 0Q-1 0 0 -10Z"/></defs>
          {[[60,121,1],[92,95,.48],[617,119,.8],[661,164,.5],[139,312,.6],[594,288,1]].map(([x,y,size]) =>
            <use key={x} href="#cad-star" transform={`translate(${x} ${y}) scale(${size})`}/>)}
        </svg>
        <svg className={styles.scene} aria-hidden="true" viewBox="0 0 720 170" preserveAspectRatio="none">
          <defs><path id="cad-fir" d="M0 0 -12 31 -6 28 -19 53 -12 50 -27 82 27 82 12 50 19 53 6 28 12 31Z"/></defs>
          <path fill="#a44725" d="M0 20Q340 168 720 25V170H0Z"/>
          <path fill="#722f1e" d="M0 70Q200 30 720 119V170H0Z"/>
          <g fill="#3a1a14">{[28,70,104,638,690].map((x,i)=><use key={x} href="#cad-fir" transform={`translate(${x},${[20,43,67,51,10][i]})`}/>)}</g>
          <path fill="#3a1a14" d="M0 80Q310 162 720 72V170H0Z"/>
        </svg>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
