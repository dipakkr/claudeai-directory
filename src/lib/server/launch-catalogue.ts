import { launchBoard, uniqueLaunches, type LaunchBoard, type RankedProject } from "@/lib/server/launch-board";
import { createHash } from "node:crypto";
import { fetchApi } from "@/lib/api-server";
import { rankedLaunches } from "@/lib/home-community";
import { TOPICS, topicSlug } from "@/lib/launch-options";
import type { ShowcaseProject } from "@/types";

const PAGE_SIZE = 24;
const LAUNCH_FILTERS = [
  { id: "all", label: "All" },
  { id: "web", label: "Web apps" },
  { id: "mcp", label: "MCP servers" },
  { id: "claude", label: "Skills & plugins" },
  { id: "open", label: "Open source" },
] as const;

export type LaunchFilter = typeof LAUNCH_FILTERS[number]["id"];
export type LaunchCatalogueFilters = { search: string; filter: LaunchFilter; topic: string; week?: string };
export type LaunchCataloguePage = {
  items: RankedProject[];
  total: number;
  board?: LaunchBoard;
  weekCounts?: Record<string, number>;
  filters: { id: LaunchFilter; label: string; count: number }[];
  topics: { name: string; count: number }[];
  nextCursor: string | null;
};

export function launchCatalogueFilters({ search, filter, topic, week }: { search?: string; filter?: string; topic?: string; week?: string }): LaunchCatalogueFilters {
  return {
    week,
    search: search?.trim().slice(0, 200) ?? "",
    filter: LAUNCH_FILTERS.find(({ id }) => id === filter)?.id ?? "all",
    topic: TOPICS.find((name) => topicSlug(name) === topic) ?? "",
  };
}

function matchesFilter(project: ShowcaseProject, filter: LaunchFilter) {
  if (filter === "all") return true;
  if (filter === "open") return Boolean(project.github_url);
  const category = project.category?.toLowerCase() ?? "";
  if (category.includes("mcp")) return filter === "mcp";
  if (/skill|agent|plugin|workflow/.test(category)) return filter === "claude";
  return filter === "web" && Boolean(category.includes("web app") || project.app_url || project.demo_url);
}

function matchesSearch(project: ShowcaseProject, query: string) {
  if (!query) return true;
  const category = project.category?.trim() || project.tech_stack?.[0]?.trim() || "Claude app";
  return [project.title, project.tagline, project.description, category, ...(project.tech_stack ?? [])]
    .filter(Boolean).join(" ").toLowerCase().includes(query);
}

export async function readLaunchCatalogue() {
  // Mongo's zero limit returns the full catalogue. Ranking and filters are applied
  // before slicing on the server, and the browser only receives the requested batch.
  return fetchApi<ShowcaseProject[]>("/showcase?limit=0", { revalidate: 0 });
}

/** The podium and Home use the full week's standings, independent of list filters. */
export function topLaunches(projects: ShowcaseProject[], selection = "auto") {
  const { board, rows } = launchBoard(projects, selection === "all" ? "auto" : selection);
  const week = board.selected === board.current ? "current" : "previous";
  const apps = rows.slice(0, 3).filter((p) => p.releaseWeek === rows[0].releaseWeek && (p.boardRank ?? Infinity) <= 3);
  return { week, apps };
}

export function launchCataloguePage(projects: ShowcaseProject[], criteria: LaunchCatalogueFilters, cursor?: string): LaunchCataloguePage | null {
  // Give the existing ranking a deterministic order for identical dates and votes.
  const sorted = [...projects].sort((a, b) => a.id.localeCompare(b.id));
  const weekly = criteria.week ? launchBoard(sorted, criteria.week) : undefined;
  const listed: RankedProject[] = weekly?.rows ?? uniqueLaunches(rankedLaunches(sorted));

  const query = criteria.search.toLowerCase();
  const matches = listed.filter((project) =>
    matchesFilter(project, criteria.filter) &&
    (!criteria.topic || project.topics?.includes(criteria.topic)) &&
    matchesSearch(project, query));

  // Count the complete filtered week even if a page ends in the middle of it.
  const weekCounts: Record<string, number> = {};
  for (const project of matches) {
    const week = project.releaseWeek ?? "";
    weekCounts[week] = (weekCounts[week] ?? 0) + 1;
  }

  // A vote, publication or promotion expiry may change ordering during scrolling.
  // Refuse an old cursor rather than skipping or showing the same launch twice.
  const order = matches.map(({ id, releaseWeek, boardRank }) => [id, releaseWeek, boardRank]);
  const revision = createHash("sha256").update(JSON.stringify(order)).digest("base64url");
  const offset = cursor ? Number(cursor.split(":")[1]) : 0;
  if (cursor && (cursor !== `${revision}:${offset}` || offset < PAGE_SIZE || offset % PAGE_SIZE !== 0 || offset >= matches.length)) {
    return null;
  }

  const nextOffset = offset + PAGE_SIZE;
  return {
    items: matches.slice(offset, nextOffset),
    total: matches.length,
    board: weekly?.board,
    weekCounts: weekly ? weekCounts : undefined,
    filters: LAUNCH_FILTERS.map((filter) => ({ ...filter, count: listed.filter((project) => matchesFilter(project, filter.id)).length }))
      .filter(({ id, count }) => id === "all" || id === criteria.filter || count > 0),
    topics: TOPICS.map((name) => ({ name, count: listed.filter((project) => project.topics?.includes(name)).length }))
      .filter(({ name, count }) => count > 0 || name === criteria.topic),
    nextCursor: nextOffset < matches.length ? `${revision}:${nextOffset}` : null,
  };
}
