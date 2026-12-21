import { Suspense } from "react";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { fetchApi } from "@/lib/api-server";
import { eligibleSponsors, type SponsorPlacements } from "@/lib/sponsors";
import HomeSponsorLink, { SponsorButton, SponsorWall } from "./HomeSponsorLink";
import SponsorAudience from "./SponsorAudience";
import styles from "./home-sponsor-slot.module.css";

export async function SponsorPlacement({ guide = false } = {}) {
  const data = await fetchApi<SponsorPlacements>("/sponsors/placements", { revalidate: 30, timeoutMs: 2500 });
  const campaigns = eligibleSponsors(data);
  if (!guide) {
    // Fill the grid from the left while retaining the booked positions for tracking.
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
