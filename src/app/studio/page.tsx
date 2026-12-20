import type { Metadata } from "next";
import type { CatalogParams } from "@/data/studio/catalog-query";
import CatalogPage from "./CatalogPage";

export const metadata = {
  title: { absolute: "Skills Marketplace for Claude | Claude AI Directory" },
  description: "Browse Claude skills for images, videos, slides and websites. Preview real examples, check requirements and find installation guides for your agent.",
  alternates: { canonical: "/skills" },
} satisfies Metadata;

export default function StudioPage({ searchParams }: { searchParams: Promise<CatalogParams> }) {
  return <CatalogPage searchParams={searchParams} />;
}
