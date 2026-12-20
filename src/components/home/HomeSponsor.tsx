"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Mail, Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { isVisibleSponsor, type SponsorCampaign, type SponsorPlacements } from "@/lib/sponsors";
import { useSponsorTracking } from "@/hooks/useSponsorTracking";
import { SponsorReach } from "@/components/advertise/SponsorReach";
import SponsorLogo from "@/components/advertise/SponsorLogo";
import { OnlineChip } from "@/components/layout/OnlineChip";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import styles from "./home-sponsor.module.css";

const enquiry = "mailto:hello@claudeai.directory?subject=Homepage%20featured%20sponsorship&body=Hi%2C%20I%27m%20interested%20in%20the%20homepage%20featured%20sponsor%20placement.%0A%0AProduct%3A%20%0AWebsite%3A%20%0APreferred%20dates%3A%20";
const GRID_CAPACITY = 8;

function subscribeViewport(onChange: () => void) {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function FeaturedSponsor({ campaign }: { campaign: SponsorCampaign }) {
  const desktop = useSyncExternalStore(subscribeViewport, () => window.matchMedia("(min-width: 1024px)").matches, () => true);
  const tracking = useSponsorTracking(campaign.campaign_id, campaign.position, desktop ? "desktop" : "mobile");
  return <a {...tracking} href={campaign.website} target="_blank" rel="sponsored noopener noreferrer" className={styles.partner} title={`${campaign.product}: ${campaign.tagline}`}>
    <SponsorLogo src={campaign.logo_url} />
    <span className={styles.product}>{campaign.product}</span>
    <span className={styles.tagline}>{campaign.tagline}</span>
  </a>;
}

export default function HomeSponsor() {
  const [open, setOpen] = useState(false);
  const { data } = useQuery({ queryKey: ["sponsors", "placements"], queryFn: () => api.get<SponsorPlacements>("/sponsors/placements"), refetchInterval: 30_000 });
  const campaigns = (data?.items ?? []).filter((item, index, items) =>
    isVisibleSponsor(item) && item.campaign_id && Number.isInteger(item.position) && item.position >= 0 && item.position < 10 && /^https?:\/\//i.test(item.website)
    && items.findIndex(other => other.campaign_id === item.campaign_id) === index
  ).slice(0, GRID_CAPACITY);

  return <section id="home-sponsor" className={styles.section} aria-labelledby="home-sponsor-heading">
    <div className={styles.heading}>
      <h2 id="home-sponsor-heading">Featured sponsors</h2>
      <OnlineChip triggerLabel="See live stats" />
    </div>
    <div className={styles.partnerGrid}>
      {campaigns.map(item => <FeaturedSponsor key={item.campaign_id} campaign={item} />)}
      {Array.from({ length: GRID_CAPACITY - campaigns.length }, (_, index) => (
        <button key={`open-${index}`} type="button" className={`${styles.partner} ${styles.openSpot}`} onClick={() => setOpen(true)} aria-label={`Enquire about sponsor slot ${campaigns.length + index + 1}`}>
          <Plus size={19} strokeWidth={1.3} aria-hidden="true" />
          <span>Your brand here</span>
        </button>
      ))}
    </div>
    <p className={styles.sponsorFooter}>
      <button type="button" onClick={() => setOpen(true)}>Advertise with us <ArrowUpRight size={12} aria-hidden="true" /></button>
    </p>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-[760px]">
        <div className={styles.enquiry}>
          <aside><SponsorReach /></aside>
          <div className={styles.enquiryBody}>
            <p className={styles.eyebrow}>Homepage placement</p>
            <DialogTitle className="text-2xl font-medium">Be part of their next discovery.</DialogTitle>
            <DialogDescription className="mt-3 text-sm leading-7">Put your product in the featured sponsor grid inside our homepage hero, alongside the latest community launches.</DialogDescription>
            <ul><li>Your product name and a short benefit</li><li>A direct link to learn more</li><li>A clearly labelled featured sponsor placement</li></ul>
            <p className={styles.note}>Contact us for available dates and pricing. The audience figures describe site traffic, not guaranteed ad impressions.</p>
            <a className={styles.contact} href={enquiry}><Mail size={15} aria-hidden="true" />Enquire about this spot</a>
            <p className={styles.email}>hello@claudeai.directory</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </section>;
}
