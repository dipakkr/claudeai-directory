import type { Metadata } from "next";
import { skillNavigation } from "@/data/studio/catalog-page";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import type { CatalogParams } from "@/data/studio/catalog-query";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import CatalogPage from "../studio/CatalogPage";
import { metadata as catalogMetadata } from "../studio/page";
import SkillsShell from "../studio/layout";

export async function generateMetadata({ searchParams }: { searchParams: Promise<CatalogParams> }): Promise<Metadata> {
  const params = await searchParams;
  return { ...catalogMetadata, robots: { index: !Object.values(params).some(Boolean), follow: true }, openGraph: { title: "Skills marketplace | Claude Directory", description: catalogMetadata.description ?? undefined, url: "/skills", images: [DEFAULT_OG_IMAGE] } };
}
export default function SkillsPage({ searchParams }: { searchParams: Promise<CatalogParams> }) {
  if (directoryLayoutEnabled) return <DirectoryShell skills={skillNavigation}><CatalogPage searchParams={searchParams} preview /></DirectoryShell>;
  return <SkillsShell><CatalogPage searchParams={searchParams} /></SkillsShell>;
}
