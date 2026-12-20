import { NextRequest, NextResponse } from "next/server";
import { catalogPage } from "@/data/studio/catalog-page";
import type { CatalogParams } from "@/data/studio/catalog-query";

export function GET(request: NextRequest) {
  const params: CatalogParams = {};
  for (const key of ["q", "output", "tag", "role", "palette", "sort", "page"]) {
    const values = request.nextUrl.searchParams.getAll(key);
    if (values.length) params[key] = values;
  }
  return NextResponse.json(catalogPage(params), { headers: { "Cache-Control": "no-store" } });
}
