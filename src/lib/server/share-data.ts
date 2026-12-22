import "server-only";
import { fetchApi } from "@/lib/api-server";
import { findGuide } from "@/data/connector-guides";
import { guideH1 } from "@/lib/connector-guides";
import { reviewedAgents } from "@/data/resource-guides";
import { hiddenSkillSlugs } from "@/data/catalog-visibility";
import { evaluatedSkills, mediaAsset } from "@/data/studio/catalog";
import { findSkillPack } from "@/data/studio/packs";
import { findDesign } from "@/data/website-designs";
import { findTemplate } from "@/data/web-templates";
import { findArtifact } from "@/app/explore/community-artifacts";
import { postTitle } from "@/lib/feed";
import { loadPluginPart } from "./plugin-parts";
import { loadSkill } from "./skills";
import logos from "@/data/mcp-logos.json";
import type { MCPServer, Agent, Plugin, Prompt, PublicProfile, Resource, ShowcaseProject, Thread } from "@/types";

export type ShareData = { title: string; label: string; artwork?: string; icon?: string; alignRight?: boolean };

// Short cover titles keep navigation and SEO boilerplate out of small previews.
const sections = new Map<string, [string, string, string?]>([
  ["skills", ["Skills for Claude", "Skills", "editorial-illustration-01"]],
  ["skills/community", ["Community skills", "Skills", "isometric-workflow-scene-01"]],
  ["skills/packs", ["Skill packs", "Skills", "surreal-product-campaign-01"]],
  ["skills/for", ["Skills by role", "Skills", "mini-characters-01"]],
  ["skills/for/ecommerce-founders", ["Skills for ecommerce founders", "Skills", "surreal-product-campaign-01"]],
  ["explore", ["Claude Explore", "Artifacts", "layered-paper-cover-01"]],
  ["explore/library", ["Artifact library", "Explore", "isometric-workflow-scene-01"]],
  ["explore/submit", ["Submit an artifact", "Explore"]],
  ["mcp", ["MCP servers", "Integrations"]],
  ["connectors", ["Claude connectors", "Integrations"]],
  ["plugins", ["Claude plugins", "Marketplace"]],
  ["agents", ["Claude agents", "Directory", "mini-characters-01"]],
  ["launches", ["Weekly launches", "Leaderboard", "motion-rocket-launch-01"]],
  ["launches/submit", ["Launch with Claude", "Launches", "orbital-horizon-og-01"]],
  ["feed", ["Community feed", "Community"]],
  ["members", ["Members", "Community", "mini-characters-01"]],
  ["blog", ["Directory blog", "Articles", "engraved-story-cover-01"]],
  ["blog/submit", ["Write for the blog", "Articles"]],
  ["guides", ["Claude guides", "Learn", "layered-paper-cover-01"]],
  ["learn", ["Learn Claude", "Guides", "editorial-illustration-01"]],
  ["jobs", ["Jobs", "Community"]],
  ["resources", ["Claude resources", "Directory"]],
  ["prompts", ["Claude prompts", "Directory"]],
  ["showcase", ["Project showcase", "Community"]],
  ["stats", ["Directory stats", "Community"]],
  ["web-design", ["Website templates", "Web design", "product-launch-site-01"]],
  ["web-design-systems", ["Design systems", "Web design", "isometric-workflow-scene-01"]],
  ["apps", ["App design", "Design systems"]],
  ["submit", ["Submit a listing", "Directory"]],
  ["about", ["About the directory", "Community"]],
  ["contact", ["Contact us", "Community"]],
  ["terms", ["Terms of service", "Directory"]],
  ["privacy", ["Privacy policy", "Directory"]],
  ["api", ["Claude API", "Developer resources"]],
  ["cheatsheet", ["Claude cheat sheet", "Tools"]],
  ["claude-code-commands", ["Claude Code commands", "Tools"]],
  ["claude-reset-tracker", ["Claude reset tracker", "Tools"]],
  ["claude-md-generator", ["CLAUDE.md generator", "Tools"]],
  ["llm-api-pricing", ["LLM API pricing", "Tools"]],
  ["llm-api-pricing/cost-calculator", ["API cost calculator", "Tools"]],
]);

function poster(asset?: string) {
  if (!asset) return;
  const files = mediaAsset(asset).files.filter(file => file.mime === "image/webp");
  return (files.find(f => f.width === 960) ?? files.at(-1))?.url;
}

export function localLogo(slug: string) {
  return Object.hasOwn(logos, slug) ? logos[slug as keyof typeof logos] : undefined;
}

export async function resolveShare(path: string[]): Promise<ShareData | undefined> {
  if (path.length > 3 || path.some(segment => !/^[a-zA-Z0-9_][a-zA-Z0-9._-]{0,159}$/.test(segment))) return;
  const section = sections.get(path.join("/"));
  if (section) {
    const [title, label, asset] = section;
    return { title, label, artwork: poster(asset), alignRight: asset === "editorial-illustration-01" };
  }
  if (path.length !== 2) return;
  const [kind, id] = path;
  // Only existing public records supply text. Never render arbitrary URL
  // parameters or fetch user-supplied image URLs in the image service.
  const lookup = <T,>(collection: string) => fetchApi<T>(`/${collection}/${id}`, { throwOnError: true, timeoutMs: 3500 });
  switch (kind) {
    case "skills": {
      if (hiddenSkillSlugs.has(id)) return;
      const skill = evaluatedSkills.find(s => s.slug === id);
      if (skill) return { title: skill.name, label: "Skill", artwork: poster(skill.assets[0]), alignRight: skill.assets[0] === "editorial-illustration-01" };
      const pack = findSkillPack(id);
      if (pack) return { title: pack.name, label: "Skill pack" };
      const record = await loadSkill(id);
      const title = record?.title || record?.name || (await loadPluginPart(kind, id))?.part.name;
      if (title) return { title, label: "Community skill" };
      return;
    }
    case "agents": {
      const record = await lookup<Agent>("agents") ?? reviewedAgents.find(a => a.id === id);
      const title = record?.title || record?.name || (await loadPluginPart(kind, id))?.part.name;
      if (title) return { title, label: "Agent" };
      return;
    }
    case "mcp": {
      const server = await lookup<MCPServer>("mcp-servers");
      if (server) return { title: server.name, label: "MCP server", icon: localLogo(server.slug || id) };
      return;
    }
    case "plugins": {
      const plugin = await lookup<Plugin>("plugins");
      if (plugin) return { title: plugin.title || plugin.name, label: "Plugin", icon: localLogo(id) };
      return;
    }
    case "connectors": {
      const guide = findGuide(id);
      if (guide) return { title: guideH1(guide), label: "Connector", icon: localLogo(guide.app.toLowerCase()) };
      return;
    }
    case "explore": {
      const artifact = await findArtifact(id);
      if (artifact) return { title: artifact.title, label: "Artifact", artwork: artifact.community ? undefined : artifact.image };
      return;
    }
    case "web-design": {
      const template = findTemplate(id);
      if (template) return { title: template.title, label: "Website template", artwork: `/design-previews/templates/${id}.webp` };
      return;
    }
    case "web-design-systems":
    case "apps": {
      const design = kind === "apps" ? findDesign(id, "apps") : findDesign(id);
      if (design) return { title: design.brand, label: "Design system", artwork: `/design-previews/${id}.webp` };
      return;
    }
    case "feed": {
      const thread = await lookup<Thread>("community/threads");
      if (thread) return { title: postTitle(thread), label: "Community post" };
      return;
    }
    case "u": {
      const member = await fetchApi<PublicProfile>(`/users/${id}`, { revalidate: 0, throwOnError: true, timeoutMs: 3500 });
      if (member) return { title: member.name || member.username, label: "Member" };
      return;
    }
    case "resources":
    case "showcase":
    case "prompts": {
      const record = await lookup<Resource | ShowcaseProject | Prompt>(kind);
      if (record) return { title: record.title, label: { resources: "Resource", showcase: "Project", prompts: "Prompt" }[kind] };
    }
  }
}
