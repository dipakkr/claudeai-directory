import "server-only";

import { catalogOutputs } from "./studio/catalog";
import { catalogPage } from "./studio/catalog-page";
import { catalogHref, queryCatalog, type CatalogParams } from "./studio/catalog-query";
import { templateCards } from "./web-templates";
import type { WebsiteTemplatePreview } from "@/app/studio/MarketplaceSkillCard";

// Use the public Skills filters for both membership and the link back to the catalog.
// Curated previews reserve only the displayed cards. Every underlying skill
// remains available via the matching public Skills filter.
type Category = { id: string; title: string; filters: CatalogParams };
const categories: Category[] = [
  { id: "launch-video-skills", title: "Launch video skills", filters: { output: "Video", tag: ["Full films", "Product launch", "Feature launch"] } },
  { id: "thumbnail-skills", title: "YouTube thumbnail skills", filters: { output: "Images", tag: "YouTube thumbnails" } },
  { id: "website-skills", title: "Website skills & templates", filters: { output: "Websites" } },
  { id: "presentation-decks", title: "Presentation decks", filters: { output: "Slides" } },
  { id: "linkedin-graphics", title: "LinkedIn graphics", filters: { output: "Images", tag: "LinkedIn" } },
  { id: "launch-patterns", title: "Launch motion patterns", filters: { output: "Video", tag: "Motion patterns" } },
  { id: "motion-techniques", title: "Launch & motion graphics", filters: { output: "Video", tag: ["Motion techniques", "Motion expansion"] } },
  { id: "web-app-skills", title: "Web app skills", filters: { output: "Web apps" } },
  { id: "store-images", title: "Amazon and Shopify images", filters: { output: "Images", tag: ["Amazon", "Shopify"] } },
  { id: "youtube-skills", title: "Skills tagged YouTube", filters: { tag: "YouTube" } },
  { id: "social-previews", title: "Open Graph images", filters: { output: "Images", tag: "OG images" } },
  { id: "study-materials", title: "Study guides and visual notes", filters: { output: "Images", role: ["Educators", "Students"] } },
  { id: "reels-shorts", title: "Reels and Shorts", filters: { tag: ["Reels", "Shorts"] } },
  { id: "ad-creatives", title: "Advertising and ecommerce", filters: { output: "Images", tag: ["Advertising", "Ecommerce", "Shopping"] } },
  { id: "model-skills", title: "3D modeling skills", filters: { output: "3D Models" } },
  { id: "production-decks", title: "Production briefs and proposals", filters: { output: "Slides", role: ["YouTube channel producers", "Short film producers", "Interview producers", "Commercial directors", "Independent production teams"] } },
  { id: "motion-films", title: "Animated reels and explainers", filters: { output: "Video", tag: "Motion collection" } },
  { id: "illustration", title: "Illustration and editorial art", filters: { output: "Images", role: ["Writers", "Creators", "Designers", "Magazine art editors", "Product marketers"] } },
  { id: "video-templates", title: "Video templates", filters: { output: "Video", tag: "Video template" } },
  { id: "editing", title: "Editing, captions and sound", filters: { output: "Images", role: ["Video sound editors", "Podcast cutters", "Reels editors", "Assistant editors", "Short-form editors", "Multicam editors", "Caption editors", "Colourists", "Documentary captioners", "Dialogue editors"] } },
  { id: "product-videos", title: "Product and marketing videos", filters: { output: "Video", role: ["Product teams", "Release managers", "Customer marketers", "Marketers", "Email marketers"] } },
  { id: "production-planning", title: "Photography and production planning", filters: { output: "Images", role: ["Podcast producers", "DIY tutorial filmmakers", "Stop-motion artists", "Archive producers", "Documentary editors", "Photography educators", "Product filmmakers", "Creative directors"] } },
  { id: "teaching-videos", title: "Lessons and course videos", filters: { output: "Video", role: ["Physics teachers", "Developer educators", "Course creators", "Primary teachers"] } },
  { id: "briefings", title: "Presentations and briefings", filters: { output: "Slides" } },
  { id: "publishing", title: "Publishing and print", filters: { output: "Images", role: ["Channel managers", "Print sellers and curators", "Support leads", "Localization leads"] } },
  { id: "video-editing", title: "Storyboards and video editing", filters: { output: "Video", role: ["Film directors", "Product educators", "Podcast editors", "Video editors"] } },
  // Keep new skills discoverable even before their topic gets a dedicated section.
  { id: "more-images", title: "More image skills", filters: { output: "Images" } },
  { id: "more-videos", title: "More video skills", filters: { output: "Video" } },
];

export const HOME_ROW_LIMIT = 8;
const sources = new Map(catalogOutputs.map(item => [item.id, item]));
const websiteTemplateSlugs = [
  "startup-launch", "fashion-store", "ai-landing-page", "designer-portfolio",
  "shopify-storefront", "b2b-reporting", "photographer-portfolio",
];

function card(item: ReturnType<typeof catalogPage>["items"][number]) {
  const source = sources.get(item.id)!;
  const slug = source.skillSlug ?? source.id;
  // Keep only responsive poster files and short previews, never full movies.
  return { ...item, slug, name: item.name.replace(/^Motion · /, "") };
}

export type HomeSkillCard = ReturnType<typeof card>;
export type HomeCollectionCard = HomeSkillCard | WebsiteTemplatePreview;

function websites(items: HomeSkillCard[]): HomeCollectionCard[] {
  // Reserve the first spot for the newest website skill, then show templates.
  const templates: WebsiteTemplatePreview[] = websiteTemplateSlugs.flatMap(slug => {
    const item = templateCards.find(template => template.slug === slug);
    return item ? [{ id: `template:${slug}`, name: item.title, href: `/web-design/${slug}`, template: true,
      image: `/design-previews/templates/${slug}.webp` }] : [];
  });
  return [...items.slice(0, 1), ...templates].slice(0, HOME_ROW_LIMIT);
}

function collectSkills() {
  const seen = new Set<string>();
  return categories.flatMap(({ id, title, filters }) => {
    const first = catalogPage(filters);
    const candidates: HomeSkillCard[] = [];
    // Keep the catalog’s newest-first order after excluding cards already shown.
    for (let page = 1; page <= first.pages && candidates.length < HOME_ROW_LIMIT; page++) {
      const result = page === 1 ? first : catalogPage({ ...filters, page: String(page) });
      for (const item of result.items) {
        const skill = card(item);
        if (!seen.has(skill.slug)) candidates.push(skill);
      }
    }

    const items: HomeCollectionCard[] = id === "website-skills" ? websites(candidates) : candidates.slice(0, HOME_ROW_LIMIT);
    if (!items.length) return [];
    for (const item of items) if (!("template" in item)) seen.add(item.slug);
    const format = first.filters.output.length === 1 ? first.filters.output[0] : null;
    return [{ id, title, href: catalogHref(first.filters), format, total: first.total, items }];
  });
}

export const homeSkillGroups = collectSkills();
// Total public catalogue size, not a count of featured cards.
export const homeSkillCount = queryCatalog(catalogOutputs, {}).total;
