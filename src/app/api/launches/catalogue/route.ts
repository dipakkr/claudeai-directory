import { NextRequest, NextResponse } from "next/server";
import { launchCatalogueFilters, launchCataloguePage, readLaunchCatalogue } from "@/lib/server/launch-catalogue";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const projects = await readLaunchCatalogue();
  if (!projects) return NextResponse.json({ message: "Couldn’t load launches." }, { status: 502, headers });

  const params = request.nextUrl.searchParams;
  const criteria = launchCatalogueFilters({
    search: params.get("search") ?? undefined,
    week: params.get("week") ?? undefined,
    filter: params.get("filter") ?? undefined,
    topic: params.get("topic") ?? undefined,
  });
  const page = launchCataloguePage(projects, criteria, params.get("cursor") ?? undefined);
  if (!page) return NextResponse.json({ message: "The launch ranking changed. Refresh to continue." }, { status: 409, headers });
  return NextResponse.json(page, { headers });
}
