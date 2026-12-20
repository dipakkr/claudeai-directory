import { appListings, listings as websiteListings, type Catalog } from "@/data/website-designs";
import { templateCards } from "@/data/web-templates";
import WebsiteBrowser from "./WebsiteBrowser";

export type DesignSearch = Promise<{ category?: string; q?: string; saved?: string; view?: string }>;

export default async function DesignCatalog({ catalog, searchParams }: { catalog: Catalog; searchParams: DesignSearch }) {
  const listings = catalog === "apps" ? appListings : websiteListings;
  const { category, q, saved, view } = await searchParams;
  const selected = listings.find(item => item.category === category)?.category ?? "";
  const query = typeof q === "string" ? q.slice(0, 100) : "";
  return <WebsiteBrowser templateCount={templateCards.length} catalog={catalog} key={JSON.stringify([selected, query, saved, view])} items={listings}
    initialList={catalog === "apps" || view === "list"} initialCategory={selected} initialQuery={query} initialSaved={saved === "1"} />;
}
