import { NextRequest, NextResponse } from "next/server";
import { examplePage } from "@/app/explore/catalog-page";
import type { ExampleParams } from "@/app/explore/catalog-query";

export async function GET(request: NextRequest) {
  const params: ExampleParams = {};
  for (const key of ["q", "format", "access", "view", "sort", "page"] as const) {
    const values = request.nextUrl.searchParams.getAll(key);
    if (values.length) params[key] = values;
  }
  return NextResponse.json(await examplePage(params), { headers: { "Cache-Control": "no-store" } });
}
