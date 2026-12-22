/** Routes which participate in the redesigned public directory. Keep standalone
 * account, billing, editorial workspaces, embeds and legacy skill packs out. */
const exact = new Set(["/", "/contact", "/members", "/stats", "/anthropic-claude-release-timelines",
  "/cheatsheet", "/claude-code-commands", "/claude-md-generator", "/claude-reset-tracker", "/claude-for-seo",
  "/claude-for-sales", "/claude-for-marketing", "/llm-api-pricing", "/llm-api-pricing/cost-calculator", "/submit"]);
const sections = new Set(["explore", "mcp", "launches", "feed", "agents", "blog", "plugins",
  "prompts", "guides", "connectors", "web-design", "web-design-systems", "apps", "u"]);
const legacySkills = new Set(["community", "for", "library", "packs"]);

export function isDirectoryRoute(pathname: string, standaloneSkillSlugs: readonly string[] = []) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (exact.has(path)) return true;
  const [section, slug, child, ...rest] = path.split("/").filter(Boolean);
  if (section === "skills") return !child && (!slug || (!legacySkills.has(slug) && !standaloneSkillSlugs.includes(slug)));
  if (section === "guides") return !rest.length;
  return sections.has(section) && !child;
}

/** Only these few high-intent collections receive automatic Next prefetching.
 * Detail cards and the long navigation tail remain click-to-load. */
export const primaryPrefetchRoutes = new Set(["/skills", "/explore", "/mcp", "/launches"]);
