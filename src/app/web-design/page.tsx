import { categories, templateCards } from "@/data/web-templates";
import { listings } from "@/data/website-designs";
import TemplateGallery from "./TemplateGallery";

type Query = Promise<{ category?: string; q?: string; saved?: string; view?: string }>;
export default async function WebDesign({ searchParams }: { searchParams: Query }) {
  const { category, q, saved, view } = await searchParams;
  const initial = {
    category: categories.find((item) => category === item) ?? "",
    query: typeof q === "string" ? q.slice(0, 100) : "",
    list: view === "list",
  };
  return (
    <TemplateGallery
      key={JSON.stringify([initial, saved])}
      initial={initial}
      savedOnly={saved === "1"}
      categories={categories}
      items={templateCards}
      designs={listings}
    />
  );
}
