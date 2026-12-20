export type HeroSection = "explore" | "skills" | "mcp" | "launches" | "feed";

export type HeroSponsor = {
  title: string;
  href: `https://${string}`;
  image: `/sponsors/${string}`;
};

// Opt in per section with an approved 2:1 cover from public/sponsors.
// Omitted sections show only editorial picks. Listings and rankings are independent.
export const heroSponsors: Partial<Record<Exclude<HeroSection, "explore">, HeroSponsor>> = {};
