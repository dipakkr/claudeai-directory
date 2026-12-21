export interface SponsorCampaign {
  campaign_id: string;
  position: number;
  product: string;
  website: string;
  tagline: string;
  logo_url?: string | null;
  ends_at?: string | null;
}

export interface SponsorPlacements {
  items: SponsorCampaign[];
  available: number;
  total: number;
}

// Inline launch ads and the launch sidebar stay independent of the shared sponsor panel.
export const SHOW_HOME_AND_LAUNCH_SPONSORS = false;

/** Hide retired house campaigns even while cached API responses expire. */
export function isVisibleSponsor(campaign: SponsorCampaign): boolean {
  return campaign.campaign_id !== "pipedream-mcp"
    && !/^https?:\/\/(?:www\.)?tooljunction\.io(?=[:/?#]|$)/i.test(campaign.website);
}

// The API can return UTC timestamps without a zone suffix.
export function sponsorActive(campaign: SponsorCampaign) {
  const end = campaign.ends_at;
  if (!end) return true;
  const utc = /(?:Z|[+-]\d\d:\d\d)$/i.test(end) ? end : end + "Z";
  return Date.parse(utc) > Date.now();
}

function eligible(campaign: SponsorCampaign) {
  if (!isVisibleSponsor(campaign) || !campaign.campaign_id || !campaign.product?.trim()) return false;
  if (!Number.isInteger(campaign.position) || campaign.position < 0 || campaign.position > 9) return false;
  if (!sponsorActive(campaign)) return false;
  try {
    const { protocol, hostname } = new URL(campaign.website);
    return (protocol === "https:" || protocol === "http:")
      && !/(^|\.)tooljunction\.io\.?$/i.test(hostname)
      && !/^tool\s*junction\b/i.test(campaign.product.trim());
  } catch {
    return false;
  }
}

export function eligibleSponsors(data: SponsorPlacements | null | undefined) {
  const campaigns: SponsorCampaign[] = [];
  for (const item of data?.items ?? []) {
    if (!eligible(item) || campaigns.some(other => other.campaign_id === item.campaign_id || other.position === item.position)) continue;
    campaigns.push(item);
  }
  return campaigns.sort((a, b) => a.position - b.position);
}
