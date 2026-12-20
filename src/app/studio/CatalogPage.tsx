import { catalogOutputs } from "@/data/studio/catalog";
import { catalogPage, skillFormats } from "@/data/studio/catalog-page";
import { catalogFacets, catalogHref, parseCatalogRequest, type CatalogParams } from "@/data/studio/catalog-query";
import Catalog from "./Catalog";
import SkillsHero from "./SkillsHero";
import PreviewCatalog from "./PreviewCatalog";

const facets = catalogFacets(catalogOutputs);
const skillCount = new Set(catalogOutputs.map((item) => item.skill)).size;

export default async function CatalogPage({ searchParams, preview = false }: {
  searchParams: Promise<CatalogParams>;
  preview?: boolean;
}) {
  const params = await searchParams;
  const result = catalogPage(params);
  const request = parseCatalogRequest(params);
  if (preview) return <PreviewCatalog initial={result} initialHref={catalogHref(request.filters, request.page)}
    facets={facets} formats={skillFormats} skillCount={skillCount} hero={<SkillsHero />} />;
  const href = catalogHref(result.filters, result.page);
  const showHero = href === "/skills";
  return <>
    {showHero && <SkillsHero />}
    <Catalog key={href} {...result} facets={facets} skillCount={skillCount} preview={preview} hasHero={showHero} formats={preview ? skillFormats : []} />
  </>;
}
