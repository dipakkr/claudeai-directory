import "server-only";
import { createHash } from "node:crypto";
import { catalogOutputs, type CatalogOutput } from "@/data/studio/catalog";
import { previewAsset } from "@/data/studio/catalog-page";
import { formatLabels, outputFormat, queryCatalog } from "@/data/studio/catalog-query";
import type { StudioMedia } from "@/data/studio/media-types";
import { appListings, listings } from "@/data/website-designs";
import { featuredDesignSlugs, homeMcpExamples } from "@/data/home-selections";
import logos from "@/data/mcp-logos.json";
import { fetchApi } from "@/lib/api-server";
import type { MCPServer } from "@/types";

type Entry = { slug: string; name: string; href: string };
export type HomeServer = Entry & { iconUrl: string | null; description: string; category: string };
export type HomeSkill = Entry & { format: string; asset: StudioMedia; motion?: StudioMedia };
export type HomeDesign = Entry & { image: string; swatches: string[]; kind: "website" | "app" };
export type HomeDiscoveryGroup =
  | { id: string; kind: "mcp"; items: HomeServer[] }
  | { id: string; kind: "skills"; items: HomeSkill[] }
  | { id: string; kind: "designs"; items: HomeDesign[] };
export type HomeDiscoveryPage = { groups: HomeDiscoveryGroup[]; nextCursor: string | null };

export const featuredSkillSlugs = ["investor-pitch-deck", "motion-cinematic-launch", "illustrated-study-notes", "editorial-storefront"];
export { featuredDesignSlugs };
export const recentSkills = queryCatalog(catalogOutputs, {}).items
  .filter(item => !featuredSkillSlugs.includes(item.skillSlug ?? item.id))
  .slice(0, 3);

const tasks = new Map<string, string>([
  ...homeMcpExamples.map(({ slug, description }) => [slug, description] as const),
  ["airtable", "Update a record in your content calendar."],
  ["sentry", "Trace a recurring error to its source."],
  ["hubspot", "Review a deal before a sales call."],
]);

// Spread each format across the full feed, even when one catalog is much smaller.
function interleave<T>(sets: T[][]): T[] {
  return sets.flatMap(set => set.map((item, i) => ({ item, position: i / set.length })))
    .sort((a, b) => a.position - b.position)
    .map(({ item }) => item);
}

function chunks<T>(items: T[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
}

function skills() {
  const seen = new Set([...featuredSkillSlugs, ...recentSkills.map(item => item.skillSlug ?? item.id)]);
  const formats = new Map<string, CatalogOutput[]>();
  for (const item of catalogOutputs) {
    const slug = item.skillSlug ?? item.id;
    if (seen.has(slug)) continue;
    seen.add(slug);
    const format = outputFormat(item);
    if (!formats.has(format)) formats.set(format, []);
    formats.get(format)!.push(item);
  }
  return interleave([...formats.values()]).map((item): HomeSkill => ({
    slug: item.skillSlug ?? item.id, name: item.skill.replace(/^Motion · /, ""), href: item.href,
    format: formatLabels[outputFormat(item)], asset: previewAsset(item.assetId),
    motion: item.motionId ? previewAsset(item.motionId, true) : undefined,
  }));
}

function designs(kind: HomeDesign["kind"]): HomeDesign[] {
  const app = kind === "app";
  const entries = app ? appListings : listings.filter(item => !featuredDesignSlugs.includes(item.slug));
  return entries.map(({ slug, brand, swatches }) => ({
    kind, slug, name: brand, swatches, href: `/${app ? "apps" : "web-design-systems"}/${slug}`, image: `/design-previews/${slug}.webp`,
  }));
}

const skillGroups = chunks(skills(), 4).map(items => ({ id: "skills:" + items[0].slug, kind: "skills" as const, items }));
const designGroups = chunks(interleave([designs("website"), designs("app")]), 5)
  .map(items => ({ id: "designs:" + items[0].slug, kind: "designs" as const, items }));

async function servers() {
  const bySlug = new Map<string, HomeServer>();
  const limit = 200;
  for (let skip = 0; ; skip += limit) {
    const url = `/mcp-servers?limit=${limit}` + (skip ? `&skip=${skip}` : "");
    const result = await fetchApi<{ data: MCPServer[] }>(url, { timeoutMs: 1200 });
    if (!Array.isArray(result?.data)) return null;
    const before = bySlug.size;
    for (const server of result.data) {
      const slug = server.slug || server.id;
      if (!slug || !server.name?.trim() || bySlug.has(slug)) continue;
      bySlug.set(slug, {
        slug, name: server.name.trim(), href: `/mcp/${encodeURIComponent(slug)}`,
        iconUrl: Object.hasOwn(logos, slug) ? logos[slug as keyof typeof logos] : null,
        description: tasks.get(slug) || (server.one_liner || server.description || "").trim().slice(0, 180),
        category: server.category || "",
      });
    }
    if (result.data.length < limit || before === bySlug.size) break;
  }
  const priority = new Map([...tasks.keys()].map((slug, i) => [slug, i]));
  return [...bySlug.values()].sort((a, b) =>
    (priority.get(a.slug) ?? tasks.size) - (priority.get(b.slug) ?? tasks.size) || a.slug.localeCompare(b.slug, "en"));
}

const pageSize = 2;

export async function homeDiscoveryPage(cursor?: string): Promise<HomeDiscoveryPage | null> {
  // Keep a session that started without MCP on the same bundled collections, even after recovery.
  if (cursor !== undefined && !/^(all|local):[\w-]{43}:\d+$/.test(cursor)) return null;
  const rows = cursor?.startsWith("local:") ? null : await servers();
  if (!rows && cursor?.startsWith("all:")) throw new Error("MCP catalog temporarily unavailable");
  // Lead with the full set of suggested tasks, then alternate shorter lists with skills and designs.
  const batches = rows?.length ? [rows.slice(0, tasks.size), ...chunks(rows.slice(tasks.size), 6)] : [];
  const mcpGroups = batches.map(items => ({ id: "mcp:" + items[0].slug, kind: "mcp" as const, items }));
  const groups = interleave<HomeDiscoveryGroup>([mcpGroups, skillGroups, designGroups]);

  // A changed catalog must never cause a repeated or skipped row when resuming.
  const revision = createHash("sha256").update(JSON.stringify(groups.map(group => group.items.map(item => item.href)))).digest("base64url");
  const prefix = `${rows ? "all" : "local"}:${revision}:`;
  const offset = cursor ? Number(cursor.split(":")[2]) : 0;
  if (cursor && (cursor !== prefix + offset || offset < pageSize || offset % pageSize || offset >= groups.length)) return null;
  const next = offset + pageSize;
  return { groups: groups.slice(offset, next), nextCursor: next < groups.length ? prefix + next : null };
}
