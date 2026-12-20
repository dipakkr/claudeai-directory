import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResourceFrame from "@/components/directory/ResourceFrame";
import { BreadcrumbSchema, SoftwareApplicationSchema } from "@/components/seo/JsonLd";
import { fetchApi } from "@/lib/api-server";
import { agentToItem, mcpToItem, pluginToItem, skillToItem, type DirectoryItem } from "@/lib/directory";
import { pluginResolution } from "@/lib/plugin-install";
import { resourceTitle, shareImage } from "@/lib/seo";
import type { Agent, MCPServer, Plugin, Skill } from "@/types";
import { workflowExample, skillGuide } from "./PluginGuides";
import PluginDetail from "./PluginDetail";

const SITE_URL = "https://www.claudeai.directory";
const pluginSnippets = new Map([
  ["superpowers", "Install the Superpowers plugin for Claude Code and try a small feature request. Check the design, agree on a plan and test the result."],
  ["sap-cds-mcp", "Explore the SAP CDS MCP plugin for Claude Code. Find setup instructions for searching CDS models and SAP Cloud Application Programming Model documentation."],
]);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const plugin = await fetchApi<Plugin>(`/plugins/${slug}`);
  if (!plugin) return { title: "Plugin Not Found" };
  const name = plugin.title || plugin.name;
  const title = slug === "superpowers" ? "Superpowers for Claude Code — Install and First Workflow" : resourceTitle(`${name} Plugin`, plugin.description);
  const description = pluginSnippets.get(slug) ?? (plugin.description || `${name} plugin for Claude Code`).slice(0, 160);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `${SITE_URL}/plugins/${slug}` },
    openGraph: { images: [shareImage(`/plugins/${encodeURIComponent(slug)}`, title)], title, description, url: `${SITE_URL}/plugins/${slug}`, type: "website" },
    twitter: { images: [shareImage(`/plugins/${encodeURIComponent(slug)}`, title).url], card: "summary_large_image", title, description },
  };
}

export default async function PluginPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plugin = await fetchApi<Plugin>(`/plugins/${slug}`);
  if (!plugin) notFound();

  // The product's wider footprint in the directory: MCP servers, skills and agents named after it.
  const brand = (plugin.title || plugin.name).trim();
  const q = encodeURIComponent(brand);
  const [related, mcp, mcps, skills, agents] = await Promise.all([
    fetchApi<{ data: Plugin[] }>(`/plugins?category=${encodeURIComponent(plugin.category)}&limit=7`),
    fetchApi<MCPServer>(`/mcp-servers/${slug}`),
    fetchApi<{ data: MCPServer[] }>(`/mcp-servers?search=${q}&limit=6`),
    fetchApi<{ data: Skill[] }>(`/skills?search=${q}&limit=6`),
    fetchApi<{ data: Agent[] }>(`/agents?search=${q}&limit=6`),
  ]);
  const named = new RegExp(`\\b${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  const ecosystem: DirectoryItem[] = [
    ...(mcps?.data ?? []).filter((s) => named.test(s.name)).map(mcpToItem),
    ...(skills?.data ?? []).filter((s) => named.test(s.name)).map(skillToItem),
    ...(agents?.data ?? []).filter((a) => named.test(a.name)).map(agentToItem),
  ].slice(0, 8);

  const resolution = pluginResolution(plugin);
  const name = plugin.title || plugin.name;

  return (
    <ResourceFrame className="min-h-screen bg-background">
      <SoftwareApplicationSchema
        name={name}
        description={plugin.description}
        url={`${SITE_URL}/plugins/${slug}`}
        author={plugin.author?.name}
        category="DeveloperApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE_URL },
          { name: "Plugins", url: `${SITE_URL}/plugins` },
          { name, url: `${SITE_URL}/plugins/${slug}` },
        ]}
      />
      <main className="min-w-0 [overflow-wrap:anywhere]">
        <PluginDetail
          plugin={plugin}
          example={await workflowExample(slug)}
          guide={skillGuide(slug, plugin.components?.skills)}
          resolution={resolution}
          related={(related?.data ?? []).filter((p) => p.id !== plugin.id).slice(0, 6).map(pluginToItem)}
          ecosystem={ecosystem}
          mcpHref={mcp ? `/mcp/${mcp.slug || slug}` : null}
        />
      </main>
    </ResourceFrame>
  );
}
