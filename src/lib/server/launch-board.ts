import { publicLaunches } from "@/lib/home-community";
import { isLaunchWeek, launchSchedule, launchWeekStart } from "@/lib/launch-weeks";
import type { ShowcaseProject } from "@/types";

export type LaunchBoard = {
  selected: string;
  current: string;
  liveCount: number;
  previousCount: number;
  weeks: string[];
};

export type RankedProject = ShowcaseProject & { boardRank?: number; releaseWeek?: string };

// Older API responses contain naive UTC timestamps, sometimes with a space instead of T.
function timestamp(...values: (string | null | undefined)[]) {
  for (const value of values) {
    if (!value) continue;
    const iso = value.trim().replace(" ", "T");
    const naive = iso.includes("T") && !/(Z|[+-]\d{2}:?\d{2})$/i.test(iso);
    const time = Date.parse(naive ? iso + "Z" : iso);
    if (Number.isFinite(time)) return time;
  }
}

export function releaseWeek(project: ShowcaseProject) {
  if (project.launch_week) return project.launch_week;
  const time = timestamp(project.listed_at, project.created_at);
  return time == null ? "" : launchWeekStart(new Date(time));
}

// The weekly competition uses the official queue order for ties. Only
// non-competition listings use a verified site badge as a tiebreaker.
function byVotes(a: ShowcaseProject, b: ShowcaseProject) {
  const votes = (p: ShowcaseProject) => p.weekly_upvotes ?? p.upvotes ?? 0;
  const time = (p: ShowcaseProject) => timestamp(p.queued_at, p.listed_at, p.created_at) ?? 0;
  const badge = (p: ShowcaseProject) => Number(!p.launch_week && p.badge_verified === true);
  return (a.weekly_rank ?? Infinity) - (b.weekly_rank ?? Infinity) ||
    votes(b) - votes(a) || badge(b) - badge(a) || time(a) - time(b) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

export function uniqueLaunches<T extends ShowcaseProject>(projects: T[]) {
  const seenIds = new Set<string>();
  const seenProjects = new Set<string>();
  return projects.filter((project) => {
    const key = [
      project.title.toLowerCase().trim(),
      (project.author_name || project.author_username || "Claude AI community").toLowerCase().trim(),
      (project.tagline || project.description).toLowerCase().trim().slice(0, 120),
    ].join("|");
    if (seenIds.has(project.id) || (!project.launch_week && seenProjects.has(key))) return false;
    seenIds.add(project.id);
    if (!project.launch_week) seenProjects.add(key);
    return true;
  });
}

export function launchBoard(
  projects: ShowcaseProject[],
  selection: string,
  current = launchSchedule().current_week,
): { board: LaunchBoard; rows: RankedProject[] } {
  // A publication date groups older listings without entering them into a competition.
  const legacy = publicLaunches(projects.filter((p) => !p.launch_week));
  const weekly = projects.filter((p) => p.status === "listed" && p.launch_week && isLaunchWeek(p.launch_week));
  const listed = uniqueLaunches([...weekly, ...legacy]
    .map((p) => ({ ...p, releaseWeek: releaseWeek(p) }))
    .filter((p) => p.releaseWeek <= current)
    .sort((a, b) => b.releaseWeek.localeCompare(a.releaseWeek) ||
      Number(Boolean(b.launch_week)) - Number(Boolean(a.launch_week)) || byVotes(a, b)));

  const liveCount = listed.filter((p) => p.launch_week === current).length;
  const weeks = Array.from(new Set(listed.map((p) => p.releaseWeek).filter((week) => week && week < current)));
  const selected = selection === "current" ? current
    : selection === "all" || selection === "previous" || (isLaunchWeek(selection) && selection <= current) ? selection
    : liveCount ? current : "previous";
  const board = { selected, current, liveCount, previousCount: listed.length - liveCount, weeks };

  // Rank the whole week before search, filters or pagination can hide any entries.
  let week: string | undefined;
  let rank = 0;
  const rows = listed.map((p) => {
    if (week !== p.releaseWeek) {
      week = p.releaseWeek;
      rank = 0;
    }
    rank = p.weekly_rank ?? rank + 1;
    return { ...p, boardRank: rank };
  }).filter((p) => {
    if (selected === "all") return true;
    if (selected === "previous") return p.launch_week !== current;
    return selected === current ? p.launch_week === current : p.releaseWeek === selected;
  });
  return { board, rows };
}
