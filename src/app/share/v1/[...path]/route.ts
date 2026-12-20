import { resolveShare } from "@/lib/server/share-data";
import { fallbackCard, shareCard } from "@/lib/server/share-card";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const { path } = await params;
    const data = await resolveShare(path);
    if (!data?.title) return new Response(null, { status: 404 });
    const response = await shareCard(data);
    if (path[0] === "u") response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    console.error("Share card unavailable", error instanceof Error ? error.name : "Unknown error");
    return fallbackCard();
  }
}
