import type { Metadata } from "next";
import type { CatalogParams } from "@/data/studio/catalog-query";
import CatalogPage from "./CatalogPage";

export const metadata: Metadata = {
  title: { absolute: "Skills marketplace | Claude Directory" },
  description: "Browse outputs from skills tested by Claude Directory. Explore the generated work, workflow, dependencies and testing notes.",
  alternates: { canonical: "/skills" },
};

export default function StudioPage({ searchParams }: { searchParams: Promise<CatalogParams> }) {
  return <CatalogPage searchParams={searchParams} />;
}
