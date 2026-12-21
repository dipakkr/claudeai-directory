"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowUpRight, Info, Plus, X } from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import SponsorLogo from "@/components/advertise/SponsorLogo";
import { useSponsorTracking, useSponsorView } from "@/hooks/useSponsorTracking";
import { openAdvertiseDialog } from "@/lib/advertise";
import { createSponsorRotation } from "@/lib/sponsor-rotation";
import type { SponsorCampaign } from "@/lib/sponsors";
import styles from "./home-sponsor-slot.module.css";

// Read at delivery time so the first mobile impression doesn't inherit the SSR desktop default.
function sponsorDevice() {
  return window.matchMedia("(min-width: 1024px)").matches ? "desktop" : "mobile";
}

export function SponsorButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => openAdvertiseDialog()}>
      {children}
    </button>
  );
}

type SponsorLinkProps = {
  campaign: SponsorCampaign;
  view?: ReturnType<typeof useSponsorView>;
  placement?: "guide" | "wall" | "floating";
};

export default function HomeSponsorLink({ campaign, view, placement = "guide" }: SponsorLinkProps) {
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  useEffect(() => {
    if (!descriptionOpen) return;
    const dismiss = () => setDescriptionOpen(false);
    window.addEventListener("blur", dismiss);
    return () => window.removeEventListener("blur", dismiss);
  }, [descriptionOpen]);
  const tracking = useSponsorTracking(campaign.campaign_id, campaign.position, sponsorDevice, view,
    placement === "guide" ? undefined : placement);
  const hostname = new URL(campaign.website).hostname;
  const tagline = campaign.tagline?.trim() || hostname;
  // The advertiser's linked homepage publishes this square Focus AI brand mark.
  const focusAiPlacement = placement !== "guide" && campaign.campaign_id === "spr_b4585e06441d4772ab65"
    && (hostname === "focusai.co.uk" || hostname === "www.focusai.co.uk");
  const link = (
    <a {...tracking} className={styles.row} href={campaign.website} target="_blank" rel="sponsored noopener noreferrer"
      title={placement === "wall" ? undefined : `${campaign.product} · ${tagline}`}>
      <span className="sr-only">Sponsored </span>
      <SponsorLogo src={campaign.logo_url} fallback={focusAiPlacement ? "/brands/focus-ai.png" : undefined} className={styles.mark} />
      <span className={styles.info}>
        <strong>{campaign.product}{placement === "guide" && <> <ArrowUpRight size={13} aria-hidden /></>}</strong>
        {placement !== "wall" && <span>{tagline}</span>}
      </span>
    </a>
  );
  if (placement !== "wall" || !campaign.tagline?.trim()) return link;
  return (
    <>
    <Tooltip.Root delayDuration={180} open={descriptionOpen}
      onOpenChange={open => setDescriptionOpen(open && document.hasFocus())}>
      <Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content side="bottom" sideOffset={5} collisionPadding={8} className={styles.descriptionTip}>
          {tagline}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
    <Popover.Root>
      <Popover.Trigger asChild>
        <button type="button" className={styles.touchDescription} aria-label={`Description for ${campaign.product}`}>
          <Info size={14} aria-hidden />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={styles.descriptionTip} side="bottom" sideOffset={5} collisionPadding={8}
          aria-label={`Description for ${campaign.product}`}>
          {tagline}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
    </>
  );
}

const dismissedKey = "cad:hide-home-sponsor";

export function SponsorWall({ campaigns }: { campaigns: SponsorCampaign[] }) {
  const wall = useRef<HTMLUListElement>(null);
  const view = useSponsorView();
  return <>
    <ul className={styles.wall} ref={wall}>
      {Array.from({ length: 10 }, (_, position) => {
        const campaign = campaigns[position];
        return <li key={position}>
          {campaign ? <HomeSponsorLink campaign={campaign} view={view} placement="wall" /> : (
            <SponsorButton className={styles.openSpot}>
              <Plus size={17} strokeWidth={1.5} aria-hidden />
              <span>Advertise here<span className="sr-only">, sponsor spot {position + 1}</span></span>
            </SponsorButton>
          )}
        </li>;
      })}
    </ul>
    <FloatingSponsor campaigns={campaigns} view={view} wall={wall} />
  </>;
}

export function FloatingSponsor({ campaigns, view, wall }: {
  campaigns: SponsorCampaign[];
  view: ReturnType<typeof useSponsorView>;
  wall?: RefObject<HTMLUListElement | null>;
}) {
  const card = useRef<HTMLDivElement>(null);
  const rotation = useRef<ReturnType<typeof createSponsorRotation> | null>(null);
  const [floatingId, setFloatingId] = useState<string>();
  const floating = campaigns.find(campaign => campaign.campaign_id === floatingId);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!campaigns.length || dismissed || typeof IntersectionObserver === "undefined") return;
    try { if (sessionStorage.getItem(dismissedKey)) return; } catch { /* Private browsing */ }
    const cycle = createSponsorRotation(campaigns);
    rotation.current = cycle;
    if (!wall) {
      const frame = requestAnimationFrame(() => setFloatingId(cycle.current()));
      return () => {
        cancelAnimationFrame(frame);
        rotation.current = null;
      };
    }
    const element = wall.current;
    if (!element) return;
    // Include the area below the viewport so a jump over the grid also crosses the threshold.
    const observer = new IntersectionObserver(([entry]) => {
      const pastWall = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      setFloatingId(pastWall ? cycle.current() : undefined);
    }, { rootMargin: `0px 0px ${document.documentElement.scrollHeight}px 0px` });
    observer.observe(element);
    return () => {
      observer.disconnect();
      rotation.current = null;
    };
  }, [campaigns, dismissed, wall]);

  const showing = Boolean(floating && !dismissed);
  useEffect(() => {
    if (showing && card.current) return rotation.current?.watch(card.current, setFloatingId);
  }, [showing, campaigns]);

  function dismiss() {
    setDismissed(true);
    try { sessionStorage.setItem(dismissedKey, "1"); } catch { /* Keep the in-page dismissal. */ }
  }

  if (!floating || dismissed) return null;
  return (
    <div ref={card} className={styles.floating} data-floating-sponsor>
      <span className={styles.adTag} aria-hidden>Ad</span>
      <HomeSponsorLink campaign={floating} view={view} placement="floating" />
      <button type="button" className={styles.close} aria-label="Dismiss sponsor" onClick={dismiss}>
        <X size={15} aria-hidden />
      </button>
    </div>
  );
}
