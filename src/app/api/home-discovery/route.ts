import { type NextRequest, NextResponse } from "next/server";
import { homeDiscoveryPage } from "@/lib/server/home-discovery";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;
  try {
    const page = await homeDiscoveryPage(cursor);
    if (!page) return NextResponse.json({ message: "The catalog changed. Refresh to continue." }, { status: 409, headers });
    return NextResponse.json(page, { headers });
  } catch {
    return NextResponse.json({ message: "Couldn’t load more resources. Try again." }, { status: 503, headers });
  }
}
