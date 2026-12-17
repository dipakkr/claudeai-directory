import type { ShowcaseProject } from "@/types";

export const FREE_LAUNCHES = 3;
export const LAUNCH_PRICE = 40;
export const LAUNCH_TERMS = `Your first ${FREE_LAUNCHES} launches are free. Each additional launch costs $${LAUNCH_PRICE} once and includes a dofollow link.`;

/** Choices shared by the launch submit and edit forms. */
export const CATEGORIES = ["Web app", "MCP server", "Skill", "Agent", "Claude Code plugin", "Workflow"];
/** What a launch is for (CATEGORIES above is what kind of thing it is). Mirrors the backend list. */
export const TOPICS = [
  "Developer tools",
  "Productivity",
  "Marketing & SEO",
  "Sales & CRM",
  "Design",
  "Data & analytics",
  "Writing & content",
  "Research",
  "Finance",
  "Education",
  "Security",
  "DevOps & infra",
  "Customer support",
  "Other",
];

/**
 * A launch is live (public) once it is listed: through the badge, publishing without it, or admin
 * approval. Same rule as the public launch list; anything else (not rejected) is a draft.
 */
export const isLaunchLive = (p: { status?: string; badge_verified?: boolean; paid_listing?: boolean }) =>
  p.status === "listed" || Boolean(p.badge_verified) || Boolean(p.paid_listing);

/** Admin-reviewed listings can also receive a dofollow link without a payment or backlink claim. */
export const hasDofollow = (p: { badge_verified?: boolean; paid_listing?: boolean; admin_verified?: boolean }) =>
  Boolean(p.badge_verified) || Boolean(p.paid_listing) || Boolean(p.admin_verified);

/** This field is set by editors only. Verification alone never exempts arbitrary Markdown links. */
export function reviewedStoryUrl(project: ShowcaseProject): string | undefined {
  const { app_url, reviewed_story_url } = project;
  if (!reviewed_story_url || !app_url || project.status !== "listed" || !project.admin_verified || !hasDofollow(project)) return;
  try {
    const target = new URL(reviewed_story_url);
    if (target.protocol === "https:" && !target.username && !target.password && target.origin === new URL(app_url).origin) {
      return reviewed_story_url;
    }
  } catch {
    return;
  }
}

/** A launch can have up to this many topics. */
export const MAX_TOPICS = 3;

/** "Marketing & SEO" -> "marketing-seo", for ?topic= links. */
export const topicSlug = (topic: string) => topic.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const PLATFORMS = ["Web", "macOS", "Windows", "Linux", "iOS", "Android", "CLI", "Chrome extension", "API"];

/** An external attribution URL is metadata until an editor opts the maker into a public byline. */
export function externalMakerProfile(project: ShowcaseProject): URL | null {
  if (project.author_id || !project.admin_verified || !project.show_author_profile || !project.author_profile_url) return null;
  try {
    const url = new URL(project.author_profile_url);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}
