import { type NextRequest, NextResponse } from "next/server";
import { artifactFormats, type ArtifactExample } from "@/app/explore/artifacts";
import { communityArtifacts } from "@/app/explore/community-artifacts";
import { allArtifactExamples } from "@/app/explore/reviewed-artifacts";
import { reviewedAgents } from "@/data/resource-guides";
import { catalogOutputs, evaluatedSkills } from "@/data/studio/catalog";
import { skillNavigation } from "@/data/studio/catalog-page";
import { outputFormat } from "@/data/studio/catalog-query";
import { templateCards } from "@/data/web-templates";
import { appListings, listings } from "@/data/website-designs";
import { fetchApi } from "@/lib/api-server";
import { guideEntries, searchDirectory, type SearchEntry } from "@/lib/directory-search";
import { mcpAuthor } from "@/lib/directory";
import { mcpCatalog } from "@/lib/server/mcp-catalog";
import type { Agent } from "@/types";

const formats = new Map(artifactFormats.map(format => [format.id, format.label]));
const outputs = new Map(catalogOutputs.map(item => [item.skillSlug ?? item.id, outputFormat(item)]));
const aliases: Record<string, string> = {
  Slides: "ppt pptx powerpoint presentations deck",
  Websites: "landing pages",
  Video: "videos motion",
};

function artifactEntry(item: ArtifactExample): SearchEntry {
  return {
    title: item.title, href: `/explore/${encodeURIComponent(item.slug)}`, kind: "Artifact",
    keywords: [formats.get(item.format), item.description, ...item.tools, ...(item.tags ?? [])].join(" "),
  };
}

// Only public labels and local destinations leave the server. Avoid shipping
// the skill and design manifests with the header on every page.
const catalog: SearchEntry[] = [
  { title: "Skills", href: "/skills", kind: "Collection" },
  { title: "MCP servers", href: "/mcp", kind: "Collection" },
  { title: "Plugins", href: "/plugins", kind: "Collection", keywords: "Claude Code plugins commands" },
  { title: "Connectors", href: "/connectors", kind: "Collection", keywords: "Claude connectors integrations" },
  { title: "Agents", href: "/agents", kind: "Collection" },
  ...guideEntries,
  { title: "Web Design", href: "/web-design", kind: "Collection", keywords: "web templates for Claude websites dashboard CRM portfolio" },
  ...templateCards.map(t => ({
    title: t.title, href: `/web-design/${t.slug}`, kind: "Web template" as const,
    keywords: [t.category, t.brand, t.example, t.summary, ...t.components].join(" "),
  })),
  { title: "Web Design Systems", href: "/web-design-systems", kind: "Collection", keywords: "website design landing pages" },
  { title: "App design", href: "/apps", kind: "Collection", keywords: "mobile apps" },
  { title: "Explore posts from X", href: "/explore", kind: "Collection" },
  { title: "Explore artifacts", href: "/explore/library", kind: "Collection" },
  ...skillNavigation.map(({ value, label }) => ({
    title: label, kind: "Collection" as const, href: `/skills?output=${encodeURIComponent(value)}`, keywords: aliases[value],
  })),
  ...evaluatedSkills.map((skill): SearchEntry => {
    const output = outputs.get(skill.slug) ?? skill.type;
    const social = /^(linkedin-|pinterest-)|-og$/.test(skill.slug) ? "social media posts" : "";
    return {
      title: skill.name, href: `/skills/${skill.slug}`, kind: "Skill",
      keywords: [output, aliases[output], social, skill.description, ...skill.tags].join(" "),
    };
  }),
  ...listings.map(item => ({
    title: item.brand, href: `/web-design-systems/${item.slug}`, kind: "Web design system" as const, keywords: "website design " + item.category + " " + item.summary,
  })),
  ...appListings.map(item => ({
    title: item.brand, href: `/apps/${item.slug}`, kind: "App design" as const, keywords: item.category + " " + item.summary,
  })),
  ...allArtifactExamples.map(artifactEntry),
];

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 120);
  if (!query || query.length < 2) return NextResponse.json([]);

  // These public indexes are cached by fetchApi. A timeout leaves the other
  // catalogs searchable, including the locally reviewed agents.
  const [mcp, agents, artifacts] = await Promise.all([
    mcpCatalog(1200),
    fetchApi<{ data: Agent[] }>("/agents?limit=200", { timeoutMs: 1200 }),
    communityArtifacts(),
  ]);
  const entries: SearchEntry[] = [
    ...catalog, ...artifacts.map(artifactEntry),
    ...mcp.map(item => ({
      title: item.name, href: `/mcp/${encodeURIComponent(item.slug || item.id)}`, kind: "MCP server" as const,
      keywords: [item.category, mcpAuthor(item), item.one_liner || item.description, ...(item.tags ?? [])].join(" "),
    })),
    ...[...(agents?.data ?? []), ...reviewedAgents].map(item => ({
      title: item.title || item.name, href: `/agents/${encodeURIComponent(item.id)}`, kind: "Agent" as const,
      keywords: [item.category, item.description, ...(item.tags ?? [])].join(" "),
    })),
  ];
  return NextResponse.json(searchDirectory(entries, query), { headers: { "Cache-Control": "private, max-age=60" } });
}
