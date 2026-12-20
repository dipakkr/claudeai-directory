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
