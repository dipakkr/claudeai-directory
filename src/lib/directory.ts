import mcpLogos from "@/data/mcp-logos.json";
import type { Agent, MCPServer, Prompt, Skill, Plugin, PluginPartDoc } from "@/types";

// One row in the ranked directory list. Every catalog type maps onto this, so
// adding a new type (plugins, setups…) means a new mapper, not a new list.
export type DirectoryType = "skill" | "mcp" | "agent" | "plugin" | "prompt";

export interface DirectoryItem {
  key: string;
  type: DirectoryType;
  name: string;
  description: string;
  href: string;
  iconUrl: string | null;
  category: string;
  tags: string[];
  /** Who made it, from real data only (never guessed). */
  author?: string;
  /** Official / verified per the source data; shows a check mark. */
  verified?: boolean;
  /** Right-hand column. `value` is compact and mono-set; `label` explains it. */
  metric: { value: string; label: string; icon?: "download" | "tools" | "upvote" | "star" } | null;
  /** Popularity within its own type; higher is better. Only compared within a type. */
  score: number;
  /** ISO date, used for the New ordering. */
  createdAt: string;
  /** The plugin it ships in, for skills and agents that come inside a plugin. */
  via?: string;
}

export type SortKey = "trending" | "top" | "new";
/** Ordered item keys per sort, e.g. from GET /rankings. */
export type Orders = Partial<Record<SortKey, string[]>>;

export const DIRECTORY_TYPES: { type: DirectoryType; label: string; chip: string }[] = [
  { type: "skill", label: "Skills", chip: "Skill" },
  { type: "mcp", label: "MCP", chip: "MCP" },
  { type: "agent", label: "Agents", chip: "Agent" },
  { type: "plugin", label: "Plugins", chip: "Plugin" },
  { type: "prompt", label: "Prompts", chip: "Prompt" },
];

export const itemKey = (type: DirectoryType, id: string) => `${type}:${id}`;

export function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return String(n);
}

/**
 * MCP endpoints often live on hosts like mcp.stripe.com or bindings.mcp.cloudflare.com, which have
 * no favicon (so a generic globe shows). Drop everything up to and including the "mcp" label.
 */
export function brandHost(hostname: string): string {
  const labels = hostname.toLowerCase().split(".");
  const i = labels.findIndex((label, idx) => idx < labels.length - 2 && /(^|-)mcp($|-)/.test(label));
  return i >= 0 ? labels.slice(i + 1).join(".") : hostname;
}

export function faviconFor(url?: string | null, size = 64): string | null {
  if (!url) return null;
  try {
    return `https://www.google.com/s2/favicons?domain=${brandHost(new URL(url).hostname)}&sz=${size}`;
  } catch {
    return null;
  }
}

/** Reviewed local assets keep catalog logos independent of third-party uptime. */
export function mcpIcon(server: MCPServer): string | null {
  const key = server.slug || server.id;
  const local = (mcpLogos as Record<string, string>)[key];
  if (typeof local === "string") return local;

  const explicit = server.branding?.icon_url?.trim();
  if (explicit) {
    try {
      const url = new URL(explicit);
      // Imports sometimes put a product page or MCP endpoint in icon_url.
      // Only recognized image paths/services can be loaded directly as images.
      if (url.protocol === "https:" && (
        /\.(png|jpe?g|webp|gif|svg|ico|avif)$/i.test(url.pathname) ||
        url.hostname === "avatars.githubusercontent.com" ||
        (url.hostname === "www.google.com" && url.pathname === "/s2/favicons")
      )) return url.href;
    } catch { /* try the product website */ }
  }
  for (const candidate of [server.links?.website, explicit, server.links?.documentation, server.documentation_url, server.connection?.url]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol !== "https:" && url.protocol !== "http:") continue;
      // Repository hosts identify the hosting platform, not the listed tool.
      if (!/(^|\.)(github\.com|gitlab\.com|npmjs\.com|claude\.ai|claude\.com)$/.test(url.hostname)) return faviconFor(candidate);
    } catch { /* try the next source */ }
  }
  return null;
}

function hasRemoteInstall(s: MCPServer): boolean {
  if (s.install) return s.install.status === "verified";
  const transport = (s.connection?.transport || "").toLowerCase();
  return /^https:\/\//.test(s.connection?.url?.trim() || "") && ["streamable-http", "http", "sse"].includes(transport);
}

/** GitHub owner of a repo URL; the official Anthropic org reads as "Anthropic". */
function githubAuthor(url?: string | null): string | undefined {
  const owner = url?.match(/github\.com\/([^/?#]+)/i)?.[1];
  if (!owner) return undefined;
  return owner.toLowerCase() === "anthropics" ? "Anthropic" : owner;
}

// Older directory imports sometimes store a plain name instead of a profile.
export function mcpAuthor(server: MCPServer) {
  const author = typeof server.author === "string" ? server.author : server.author?.name;
  return typeof author === "string" ? author.trim() || undefined : undefined;
}

export function mcpToItem(s: MCPServer): DirectoryItem {
  const tools = s.capabilities?.tools?.length ?? 0;
  return {
    author: mcpAuthor(s),
    verified: Boolean(s.official),
    key: itemKey("mcp", s.slug || s.id),
    type: "mcp",
    name: s.name,
    description: s.one_liner || s.description || "",
    href: `/mcp/${s.slug || s.id}`,
    iconUrl: mcpIcon(s),
    category: s.category || "",
    tags: s.tags ?? [],
    metric:
      tools > 0
        ? { value: `${tools}`, label: tools === 1 ? "tool" : "tools", icon: "tools" }
        : s.official
          ? { value: "official", label: "reference server" }
          : null,
    // Fallback order until install events exist: servers users can add with a
    // verified command first (install over discovery), then by how much they do.
    score: (hasRemoteInstall(s) ? 10000 : 0) + tools,
    createdAt: s.created_at,
  };
}

export function skillToItem(s: Skill): DirectoryItem {
  return {
    key: itemKey("skill", s.id),
    author: githubAuthor(s.github_url),
    verified: Boolean(s.verified || s.source === "official"),
    type: "skill",
    name: s.title || s.name,
    description: s.description || "",
    href: `/skills/${s.id}`,
    iconUrl: null,
    category: s.category || "",
    tags: s.tags ?? [],
    metric: s.downloads > 0 ? { value: compactNumber(s.downloads), label: "downloads", icon: "download" } : null,
    score: s.downloads + (s.featured ? 100000 : 0),
    createdAt: s.created_at,
  };
}

export function promptToItem(p: Prompt): DirectoryItem {
  return {
    key: itemKey("prompt", p.id),
    type: "prompt",
    name: p.title,
    description: p.description || "",
    href: `/prompts/${p.id}`,
    iconUrl: null,
    category: p.category || "",
    tags: p.tags ?? [],
    metric: p.upvotes > 0 ? { value: compactNumber(p.upvotes), label: "upvotes", icon: "upvote" } : null,
    score: p.upvotes + (p.verified ? 0.5 : 0),
    createdAt: p.created_at,
  };
}

// Hosts whose favicon says nothing about the plugin (many authors link a GitHub profile or Anthropic).
const GENERIC_ICON_HOSTS = /(^|\.)(github\.com|githubusercontent\.com|anthropic\.com|claude\.com|claude\.ai)$/i;

/** The plugin's own logo when it has a real site; null lets the tile use a topic icon instead. */
export function pluginIcon(p: Pick<Plugin, "author" | "homepage">): string | null {
  for (const url of [p.author?.url, p.homepage]) {
    try {
      if (url && !GENERIC_ICON_HOSTS.test(new URL(url).hostname)) return faviconFor(url);
    } catch {
      // Not a URL: try the next one.
    }
  }
  return null;
}

export function pluginToItem(p: Plugin): DirectoryItem {
  const installs = p.official?.installs ?? 0;
  return {
    key: itemKey("plugin", p.id),
    author: p.author?.name || githubAuthor(p.github_url),
    type: "plugin",
    name: p.title || p.name,
    description: p.description || "",
    href: `/plugins/${p.id}`,
    iconUrl: pluginIcon(p),
    category: p.category || "",
    tags: [],
    verified: Boolean(p.official?.anthropic_verified),
    // Anthropic's count, labelled as such wherever it is shown.
    metric: installs > 0 ? { value: compactNumber(installs), label: "marketplace installs", icon: "download" } : null,
    score: installs,
    createdAt: p.created_at,
  };
}

/** A skill or agent that ships inside a plugin. Ranked by its plugin's marketplace installs. */
export function partToItem(p: PluginPartDoc, nth = 0): DirectoryItem {
  const type: DirectoryType = p.kind === "agents" ? "agent" : "skill";
  const installs = p.plugin.installs || 0;
  // Lists carry every part (thousands), so rows stay small: short description.
  const plain = p.description.replace(/\*\*|__/g, "");
  const description = plain.length > 120 ? `${plain.slice(0, 119).trimEnd()}…` : plain;
  return {
    key: itemKey(type, p.slug),
    type,
    name: p.name,
    description,
    href: `/${p.kind}/${p.slug}`,
    iconUrl: null,
    category: p.plugin.category || "",
    tags: [],
    author: p.plugin.author || undefined,
    verified: p.plugin.verified,
    via: p.plugin.title,
    metric: installs > 0 ? { value: compactNumber(installs), label: "plugin installs", icon: "download" } : null,
    // Every part shares its plugin's count: damp the 2nd, 3rd… so one big plugin doesn't fill the top of the list.
    score: installs / (nth + 1) ** 2,
    createdAt: p.created_at,
  };
}

/** Plugin parts as list rows, in the order given (most-installed plugin first). */
export function partsToItems(parts: PluginPartDoc[]): DirectoryItem[] {
  const seen = new Map<string, number>();
  return parts.map((p) => {
    const nth = seen.get(p.plugin_id) ?? 0;
    seen.set(p.plugin_id, nth + 1);
    return partToItem(p, nth);
  });
}

export function agentToItem(a: Agent): DirectoryItem {
  const stars = a.stars ?? 0;
  return {
    key: itemKey("agent", a.id),
    author: a.author?.name || githubAuthor(a.github_url),
    type: "agent",
    name: a.title || a.name,
    description: a.description || "",
    href: `/agents/${a.id}`,
    iconUrl: null,
    category: a.category || "",
    tags: a.tags ?? [],
    // Agents are files inside a repository, so this is the repo's star count, not the agent's.
    metric: stars > 0 ? { value: compactNumber(stars), label: "repo stars", icon: "star" } : null,
    score: stars,
    createdAt: a.created_at,
  };
}

/**
 * Orders a mixed list without comparing incomparable units (tools vs installs
 * vs upvotes): each item is ranked by its percentile within its own type, so
 * the merged list interleaves types in proportion to their catalog size.
 */
export function rankMixed(items: DirectoryItem[]): DirectoryItem[] {
  const typeOrder: Record<DirectoryType, number> = { skill: 0, mcp: 1, agent: 2, plugin: 3, prompt: 4 };
  const byType = new Map<DirectoryType, DirectoryItem[]>();
  for (const item of items) {
    const list = byType.get(item.type) ?? [];
    list.push(item);
    byType.set(item.type, list);
  }
  const ranked: { item: DirectoryItem; pct: number }[] = [];
  for (const list of byType.values()) {
    // Stable sort keeps the API's own order for ties (e.g. prompts with 0 upvotes).
    const sorted = [...list].sort((a, b) => b.score - a.score);
    sorted.forEach((item, i) => ranked.push({ item, pct: i / sorted.length }));
  }
  return ranked
    .sort((a, b) => a.pct - b.pct || typeOrder[a.item.type] - typeOrder[b.item.type])
    .map((r) => r.item);
}

export function rankWithinType(items: DirectoryItem[]): DirectoryItem[] {
  return [...items].sort((a, b) => b.score - a.score);
}

/**
 * Orderings for the Trending / Top / New tabs. Rankings from the API win when
 * present; otherwise Top (and Trending, until install events exist) use the
 * per-type order, and New uses created_at.
 */
export function buildOrders(items: DirectoryItem[], ranked: Orders = {}, mixed = true): Record<SortKey, string[]> {
  const present = new Set(items.map((i) => i.key));
  const fallbackTop = (mixed ? rankMixed(items) : rankWithinType(items)).map((i) => i.key);
  const complete = (keys?: string[]) => {
    if (!keys?.length) return null;
    const seen = new Set(keys.filter((k) => present.has(k)));
    // Items the ranking did not mention keep their fallback position at the end.
    return [...seen, ...fallbackTop.filter((k) => !seen.has(k))];
  };
  const byNew = [...items]
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
    .map((i) => i.key);
  return {
    trending: complete(ranked.trending) ?? fallbackTop,
    top: complete(ranked.top) ?? fallbackTop,
    new: complete(ranked.new) ?? byNew,
  };
}
