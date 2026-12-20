import { mcpCatalog } from "@/lib/server/mcp-catalog";
import type { Metadata } from "next";
import { fetchApi } from "@/lib/api-server";
import { loadOrders } from "@/lib/server/rankings";
import { listingRobots } from "@/lib/seo";
import { mcpToItem } from "@/lib/directory";
import type { ShowcaseProject } from "@/types";
import type { Pulse } from "@/components/home/HomePulse";
import McpLaunchesSection from "@/components/directory/McpLaunchesSection";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import { isMcpLaunch, rankedLaunches } from "@/lib/home-community";
import MCPClient from "./MCPClient";

type ListingParams = Promise<{ category?: string; search?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: ListingParams }): Promise<Metadata> {
  const params = await searchParams;
  return { robots: listingRobots(params) };
}

export default async function MCPPage({
  searchParams,
}: {
  searchParams: ListingParams;
}) {
  const params = await searchParams;
  // Fetch the whole index; search and category filter client-side so the
  // ranked list, chips and counts stay consistent.
  const [servers, ranked, showcase, pulse] = await Promise.all([
    mcpCatalog(),
    loadOrders("mcp", directoryLayoutEnabled ? 1500 : undefined),
    fetchApi<ShowcaseProject[]>("/showcase?limit=100", { timeoutMs: directoryLayoutEnabled ? 2000 : undefined }),
    fetchApi<Pick<Pulse, "upvotes_today">>("/stats/pulse", { revalidate: 60, timeoutMs: directoryLayoutEnabled ? 1500 : undefined }),
  ]);
  // Live MCP launches, ranked like every launch list.
  const mcpLaunches = rankedLaunches(showcase ?? []).filter(isMcpLaunch);

  const listing = (
    <MCPClient
      items={servers.map(mcpToItem)}
      initialParams={{ category: params.category, search: params.search }}
      ranked={ranked}
      launches={<McpLaunchesSection launches={mcpLaunches} upvotesToday={pulse?.upvotes_today} />}
      builderPreview={directoryLayoutEnabled}
    />
  );
  return directoryLayoutEnabled ? <DirectoryShell>{listing}</DirectoryShell> : listing;
}
