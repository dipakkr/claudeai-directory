import { Suspense } from "react";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { fetchApi } from "@/lib/api-server";
import { isVisibleSponsor, type SponsorCampaign, type SponsorPlacements } from "@/lib/sponsors";
import HomeSponsorLink, { SponsorButton, SponsorWall } from "./HomeSponsorLink";
import SponsorAudience from "./SponsorAudience";
import styles from "./home-sponsor-slot.module.css";

function eligible(campaign: SponsorCampaign) {
  if (!isVisibleSponsor(campaign) || !campaign.campaign_id || !campaign.product?.trim()) return false;
  if (!Number.isInteger(campaign.position) || campaign.position < 0 || campaign.position > 9) return false;
  if (campaign.ends_at && !(Date.parse(campaign.ends_at) > Date.now())) return false;
  try {
    const { protocol, hostname } = new URL(campaign.website);
    return (protocol === "https:" || protocol === "http:")
      && !/(^|\.)tooljunction\.io\.?$/i.test(hostname)
      && !/^tool\s*junction\b/i.test(campaign.product.trim());
  } catch {
    return false;
  }
}

export async function SponsorPlacement({ guide = false } = {}) {
  const data = await fetchApi<SponsorPlacements>("/sponsors/placements", { revalidate: 30, timeoutMs: 2500 });
  const campaigns: SponsorCampaign[] = [];
  for (const item of data?.items ?? []) {
    if (!eligible(item) || campaigns.some(other => other.campaign_id === item.campaign_id || other.position === item.position)) continue;
    campaigns.push(item);
  }
  if (!guide) {
    // Fill the grid from the left while retaining the booked positions for tracking.
    campaigns.sort((a, b) => a.position - b.position);
    return <div className={styles.support}>
      <div className={styles.wallHeader}>
        <div className={styles.credit}>
          {!campaigns.length && <h2>Sponsor spots</h2>}
          {campaigns.length > 0 && <span className={styles.supportCopy}>Claude Directory is supported by these incredible partners and sponsors.</span>}
          <SponsorButton className={styles.advertise}>Advertise with us</SponsorButton>
        </div>
        <SponsorAudience />
      </div>
      <SponsorWall campaigns={campaigns} />
    </div>;
  }

  const links = campaigns.map(campaign => <HomeSponsorLink key={campaign.campaign_id} campaign={campaign} />);
  return (
    <div className={styles.panel} data-compact={links.length <= 1 || undefined}>
      <h2 className={styles.heading}>
        <SponsorButton className={styles.label}>
          <Megaphone size={16} aria-hidden /> Sponsored
        </SponsorButton>
      </h2>
      {links.length > 0 ? (
        <ul className={styles.links}>
          {links.map(link => <li key={link.key}>{link}</li>)}
        </ul>
      ) : (
        <p className={styles.empty}>Introduce your product to people building with Claude.</p>
      )}
      <SponsorButton className={styles.action}>
        {links.length ? "Advertise with us" : "Sponsor a spot"} <ArrowUpRight size={14} aria-hidden />
      </SponsorButton>
    </div>
  );
}

export default function HomeSponsorSlot({ guide = false, className = "" }: { guide?: boolean; className?: string }) {
  return (
    <aside className={`${guide ? styles.slot : styles.home} ${className}`} aria-label={guide ? "Guide sponsorship" : "Homepage sponsorship"}>
      <Suspense fallback={<div className={guide ? `${styles.panel} ${styles.placeholder}` : styles.wallPlaceholder} aria-hidden="true" />}>
        <SponsorPlacement guide={guide} />
      </Suspense>
    </aside>
  );
}
