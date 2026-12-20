import "server-only";
import { fetchApi } from "@/lib/api-server";
import type { MCPServer } from "@/types";

// Search, category counts and rankings need the whole index, including new
// approvals past the first API page. Multiple records may share a detail URL.
export async function mcpCatalog(timeoutMs?: number) {
  const servers = new Map<string, MCPServer>();
  const limit = 200;
  for (let skip = 0; ; skip += limit) {
    const page = await fetchApi<{ data: MCPServer[] }>(
      `/mcp-servers?limit=${limit}${skip ? "&skip=" + skip : ""}`,
      { timeoutMs, revalidate: 60 },
    );
    if (!Array.isArray(page?.data)) break;
    const before = servers.size;
    for (const server of page.data) {
      const slug = server.slug || server.id;
      if (slug && !servers.has(slug)) servers.set(slug, server);
    }
    // Guard against older API versions that ignore skip.
    if (page.data.length < limit || before === servers.size) break;
  }
  return [...servers.values()];
}
