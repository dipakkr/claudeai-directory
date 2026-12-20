// Keep search, navigation and sitemap entries independent of the full guides.
export const topics = [
  {
    slug: "seo",
    title: "Claude for SEO",
    description: "Investigate a drop in clicks with Claude. Compare Search Console exports, check audit findings and decide which pages to update.",
    keywords: ["search engine optimization", "search console", "keyword research", "content briefs", "internal links", "SEO audit", "traffic drop"],
  },
  {
    slug: "sales",
    title: "Claude for Sales",
    description: "See how sales teams use Claude to qualify accounts, review calls, answer objections and find out what’s holding up a deal.",
    keywords: ["sales call prep", "discovery calls", "follow-up email", "deal review", "CRM", "sales pipeline", "close plan"],
  },
  {
    slug: "marketing",
    title: "Claude for Marketing",
    description: "Follow a campaign from customer research to ad creative, landing pages and weekly reporting with Claude. See the tools marketers use at each step.",
    keywords: ["campaign planning", "content repurposing", "messaging", "marketing strategy", "copywriting", "product launches", "A/B testing"],
  },
] satisfies { slug: "seo" | "sales" | "marketing"; title: string; description: string; keywords: string[] }[];

export type TopicSlug = (typeof topics)[number]["slug"];
