import type { DirectoryItem } from "@/lib/directory";

type Placement = { slug: string; task: string; startsAt: string; endsAt: string };
type Server = Pick<DirectoryItem, "key" | "name" | "href" | "iconUrl">;
export type PromotedServer = Pick<Server, "name" | "href" | "iconUrl"> & { task: string };

// Approved MCP placements only, in display order. Use ISO timestamps with timezone.
// The general sponsor inventory and launch leaderboard are separate placements.
const approved: readonly Placement[] = [];

export function mcpPromotions(
  items: readonly Server[],
  placements: readonly Placement[] = approved,
  now = Date.now(),
) {
  const active = placements.filter(({ startsAt, endsAt }) =>
    Date.parse(startsAt) <= now && now < Date.parse(endsAt));
  const catalog = new Map(items.map(item => [item.key, item]));
  const servers: PromotedServer[] = [];
  for (const { slug, task } of active) {
    const item = catalog.get(`mcp:${slug}`);
    if (!item || !task.trim()) continue;
    servers.push({ name: item.name, href: item.href, iconUrl: item.iconUrl, task });
    catalog.delete(item.key);
  }
  return { servers };
}
