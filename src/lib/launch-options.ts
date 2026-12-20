import type { ShowcaseProject } from "@/types";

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

/** Public one-time price in USD. Checkout also checks the API's price in cents. */
export const LAUNCH_LINK_PRICE = 29;

type LaunchLink = {
  status?: string;
  badge_verified?: boolean;
  paid_listing?: boolean;
  admin_verified?: boolean;
  launch_week?: string | null;
  weekly_rank?: number | null;
  weekly_winner?: boolean | null;
};

/** Explicit publication state takes precedence over legacy payment and badge flags. */
export const isLaunchLive = (p: LaunchLink) => p.status == null
  ? Boolean(p.badge_verified || p.paid_listing || p.admin_verified)
  : p.status === "listed";

/** Only the server's finalized result can award a weekly link. Preserve pre-weekly entitlements. */
export function hasDofollow(p: LaunchLink) {
  if (p.status != null && p.status !== "listed") return false;
  return Boolean(p.paid_listing || p.weekly_winner || (!p.launch_week && (p.badge_verified || p.admin_verified)));
}

/** The server writes weekly_rank and weekly_winner together when voting closes. */
export function canUpgradeLaunchLink(p: LaunchLink) {
  if (p.status !== "listed" || hasDofollow(p)) return false;
  return !p.launch_week || (p.weekly_winner === false && (p.weekly_rank ?? 0) > 3);
}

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
