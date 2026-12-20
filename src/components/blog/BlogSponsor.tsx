"use client";

import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { openAdvertiseDialog } from "@/lib/advertise";
import { useSponsorTracking } from "@/hooks/useSponsorTracking";
import { isVisibleSponsor, type SponsorCampaign, type SponsorPlacements } from "@/lib/sponsors";
import styles from "./blog.module.css";

function subscribeViewport(onChange: () => void) {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function Campaign({ campaign, compact }: { campaign: SponsorCampaign; compact: boolean }) {
  const desktop = useSyncExternalStore(subscribeViewport, () => window.matchMedia("(min-width: 1024px)").matches, () => true);
  const tracking = useSponsorTracking(campaign.campaign_id, campaign.position, desktop ? "desktop" : "mobile");
  return <a {...tracking} href={campaign.website} target="_blank" rel="sponsored noopener noreferrer" className={`${styles.sponsor} ${compact ? styles.sponsorCompact : ""}`}>
    <span className={styles.sponsorLabel}>Sponsored</span>
    <span className={styles.sponsorCopy}><strong>{campaign.product}</strong><span>{campaign.tagline}</span></span>
    <span className={styles.sponsorCta}>Learn more <ArrowUpRight size={14} aria-hidden="true" /></span>
  </a>;
}

export default function BlogSponsor({ compact = false }: { compact?: boolean }) {
  const { data } = useQuery({ queryKey: ["sponsors", "placements"], queryFn: () => api.get<SponsorPlacements>("/sponsors/placements"), refetchInterval: 30_000 });
  const campaign = data?.items.find(item => isVisibleSponsor(item) && item.campaign_id && Number.isInteger(item.position) && item.position >= 0 && item.position < 10 && /^https?:\/\//i.test(item.website));
  if (campaign) return <Campaign campaign={campaign} compact={compact} />;
  if (!data) return null;
  return <button type="button" onClick={() => openAdvertiseDialog()} className={`${styles.sponsor} ${compact ? styles.sponsorCompact : ""}`}>
    <span className={styles.sponsorLabel}>Sponsor</span>
    <span className={styles.sponsorCopy}><strong>Built for people building with Claude?</strong><span>Put your product in front of the community.</span></span>
    <span className={styles.sponsorCta}>Become a sponsor <ArrowUpRight size={14} aria-hidden="true" /></span>
  </button>;
}
