import type { CatalogOutput } from "./catalog";

export const CATALOG_PAGE_SIZE = 24;
export type CatalogFilters = { q: string; output: string[]; tag: string[]; role: string[]; palette: string[]; sort: string };
export type CatalogParams = Record<string, string | string[] | undefined>;
export type CatalogFacet = { value: string; count: number };
export type CatalogFacets = Record<"output" | "tag" | "role" | "palette", CatalogFacet[]>;
const values = (value: string | string[] | undefined) => [...new Set((Array.isArray(value) ? value : value ? [value] : []).filter(Boolean))];
const skillKey = (item: CatalogOutput) => item.skillSlug ?? item.href.split("?")[0];

// Web is retained for existing links. In the directory, distinguish public
// sites from applications with controls, workbooks and editable data.
export function outputFormat(item: Pick<CatalogOutput, "output" | "skillSlug" | "tags">): keyof typeof formatLabels {
  if (item.output !== "Web") return item.output;
  return item.skillSlug === "operations-console" || item.tags?.includes("Interactive workbook") || item.tags?.includes("Web app")
    ? "Web apps" : "Websites";
}

export const formatLabels = {
  Video: "Videos", Websites: "Websites", "Web apps": "Web apps",
  Slides: "Slides", Images: "Images", "3D Models": "3D models",
};

export function parseCatalogRequest(params: CatalogParams) {
  const first = (key: string) => values(params[key])[0] ?? "";
  const filters: CatalogFilters = { q: first("q").slice(0, 200), output: values(params.output), tag: values(params.tag), role: values(params.role), palette: values(params.palette), sort: ["featured", "name"].includes(first("sort")) ? first("sort") : "newest" };
  const requested = Number(first("page"));
  return { filters, page: Math.max(1, Number.isSafeInteger(requested) ? requested : 1) };
}

export function queryCatalog(outputs: CatalogOutput[], params: CatalogParams) {
  const { filters, page: requested } = parseCatalogRequest(params);
  const query = filters.q.trim().toLowerCase();
  // Match every example first, so a style-specific search can still discover
  // a skill through a secondary example. Browse results show one card per skill.
  const matchingExamples = outputs.filter(item => {
    const text = `${item.name} ${item.output} ${formatLabels[outputFormat(item)]} ${item.category} ${item.palette} ${item.role} ${item.skill} ${(item.tags ?? []).join(" ")}`.toLowerCase();
    return text.includes(query) && (!filters.output.length || filters.output.includes(item.output) || filters.output.includes(outputFormat(item))) && (!filters.role.length || filters.role.includes(item.role)) && (!filters.palette.length || filters.palette.includes(item.palette)) && (!filters.tag.length || filters.tag.some(tag => item.tags?.includes(tag)));
  });
  const representatives = new Map<string, CatalogOutput>();
  for (const item of matchingExamples) if (!representatives.has(skillKey(item))) representatives.set(skillKey(item), item);
  const matched = [...representatives.values()];
  if (filters.sort === "newest") {
    // New examples can raise a skill's recency without replacing its primary
    // preview with a portrait/square duplicate. Never regroup after pagination.
    const latest = new Map<string, number>();
    outputs.forEach((item, index) => latest.set(skillKey(item), Math.max(latest.get(skillKey(item)) ?? -1, item.addedOrder ?? index)));
    matched.sort((a, b) => latest.get(skillKey(b))! - latest.get(skillKey(a))!);
  }
  if (filters.sort === "name") matched.sort((a, b) => a.skill.localeCompare(b.skill) || a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(matched.length / CATALOG_PAGE_SIZE));
  const page = Math.min(pages, requested);
  return { filters, total: matched.length, page, pages, items: matched.slice((page - 1) * CATALOG_PAGE_SIZE, page * CATALOG_PAGE_SIZE) };
}

export function catalogHref(filters: CatalogFilters, page = 1) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const key of ["output", "tag", "role", "palette"] as const) for (const value of filters[key]) params.append(key, value);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  return `/skills${params.size ? `?${params}` : ""}`;
}

export function catalogFacets(outputs: CatalogOutput[]): CatalogFacets {
  const count = (select: (item: CatalogOutput) => string[]): CatalogFacet[] => {
    const skills = new Map<string, Set<string>>();
    for (const item of outputs) for (const value of select(item)) {
      if (!skills.has(value)) skills.set(value, new Set());
      skills.get(value)!.add(skillKey(item));
    }
    return [...skills].map(([value, matches]) => ({ value, count: matches.size }));
  };
  return { output: count(item => [item.output]), tag: count(item => item.tags ?? []), role: count(item => [item.role]), palette: count(item => [item.palette]) };
}
