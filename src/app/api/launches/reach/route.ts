import { NextRequest, NextResponse } from "next/server";
import { fetchApi } from "@/lib/api-server";

/** Same public Open Stats response used by the directory-wide query cache.
 * Read through the server's configured API so local previews and production use
 * the same source, including when the API is not directly browser-accessible. */
export async function GET(request: NextRequest) {
  const days = request.nextUrl.searchParams.get("days");
  if (days !== "7" && days !== "30") return NextResponse.json({ message: "Choose 7 or 30 days." }, { status: 400 });
  const data = await fetchApi<{ days?: number }>(`/stats/open?days=${days}`, { revalidate: 600, timeoutMs: 2500 });
  if (!data || data.days !== Number(days)) return NextResponse.json({ message: "Activity statistics are unavailable." }, { status: 502 });
  return NextResponse.json(data, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
