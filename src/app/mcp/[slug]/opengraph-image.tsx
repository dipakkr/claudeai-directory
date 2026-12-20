import { fallbackCard, shareCard } from "@/lib/server/share-card";
import { resolveShare } from "@/lib/server/share-data";

export const alt = "Claude AI Directory MCP server";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const server = await resolveShare(["mcp", slug]);
    return server ? await shareCard(server) : new Response(null, { status: 404 });
  } catch {
    return fallbackCard();
  }
}
