import { artifactFormats, type ArtifactExample } from "./artifacts";
import type { ExampleCard } from "./cards";

export type ExampleParams = Partial<Record<"format" | "q" | "access" | "page" | "view" | "sort", string | string[]>>;
export const PAGE_SIZE = 24;

function firstValue(value: ExampleParams["q"]) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function searchWords(text: string): string[] {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function parseFilters(params: ExampleParams) {
  const selected = artifactFormats.find(({ id }) => id === firstValue(params.format));
  const query = firstValue(params.q).trim().slice(0, 120);
  const access = firstValue(params.access);
  const requestedPage = firstValue(params.page);
  const page = /^\d+$/.test(requestedPage) ? Math.max(1, Number(requestedPage)) : 1;
  return {
    selected, query, page,
    sourceOnly: access === "source", savedOnly: access === "saved",
    list: firstValue(params.view) === "list", alphabetical: firstValue(params.sort) === "name",
  };
}


export function exampleHref(filters: ReturnType<typeof parseFilters>, page = 1) {
  const next = new URLSearchParams();
  if (filters.selected) next.set("format", filters.selected.id);
  if (filters.query) next.set("q", filters.query);
  if (filters.savedOnly) next.set("access", "saved");
  else if (filters.sourceOnly) next.set("access", "source");
  if (filters.list) next.set("view", "list");
  if (filters.alphabetical) next.set("sort", "name");
  if (page > 1) next.set("page", String(page));
  return next.size ? `/explore?${next}` : "/explore";
}

export function queryExamples(collection: ArtifactExample[], filters: ReturnType<typeof parseFilters>, cumulative = false) {
  const { selected, query, page: requestedPage, sourceOnly, savedOnly, list, alphabetical } = filters;
  const terms = searchWords(query);
  const matches = collection.filter((artifact) => {
    if (selected && selected.id !== artifact.format) return false;
    if (terms.length === 0) return true;
    const format = artifactFormats.find(({ id }) => id === artifact.format);
    const titleWords = searchWords(artifact.title);
    const otherWords = searchWords([artifact.description, format?.label, ...artifact.tools, ...(artifact.tags ?? [])].join(" "));
    return terms.every((term) => titleWords.some((word) => word.startsWith(term)) || otherWords.includes(term));
  });
  const editable = matches.filter(hasSource);
  const results = sourceOnly ? editable : matches;
  if (alphabetical) results.sort((a, b) => a.title.localeCompare(b.title, "en"));
  const pages = savedOnly ? 1 : Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(pages, requestedPage);
  const offset = cumulative ? 0 : (page - 1) * PAGE_SIZE;
  const items: ExampleCard[] = (savedOnly ? results : results.slice(offset, page * PAGE_SIZE)).map((item) => ({
    slug: item.slug, title: item.title, description: list ? item.description : "", format: item.format,
    label: artifactFormats.find(({ id }) => id === item.format)?.label ?? item.format,
    thumbnail: item.thumbnail, image: item.image, video: Boolean(item.video || item.community?.video), editable: hasSource(item),
    author: item.community?.author ? `@${item.community.author}` : undefined,
  }));
  return { items, page, pages, total: results.length, matches: matches.length, editable: editable.length };
}

export function hasSource(example: ArtifactExample) {
  return Boolean(example.downloads?.some(({ kind }) => kind === "source"));
}
