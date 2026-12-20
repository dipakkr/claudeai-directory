const DAY = 86_400_000;
const WEDNESDAY = 3;

export type LaunchSummary = {
  current_week: string;
  next_launch_at: string;
  queued: number | null;
};

/** Weeks are assigned and finalized on the API at Wednesday 00:00 UTC. */
export function launchWeekStart(date: Date) {
  const sinceWednesday = (date.getUTCDay() - WEDNESDAY + 7) % 7;
  return new Date(date.getTime() - sinceWednesday * DAY).toISOString().slice(0, 10);
}

export function launchSchedule(now = new Date()): LaunchSummary {
  const current = launchWeekStart(now);
  return { current_week: current, next_launch_at: new Date(Date.parse(current) + 7 * DAY).toISOString(), queued: null };
}

export function isLaunchWeek(week: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return false;
  const date = new Date(week);
  return Number.isFinite(date.getTime()) && launchWeekStart(date) === week;
}

const longDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric",
});
const range = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
const shortRange = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" });

export function formatLaunchDate(iso: string | null | undefined) {
  const date = iso && Date.parse(iso);
  return typeof date === "number" && Number.isFinite(date) ? longDate.format(date) : "Wednesday";
}

export function formatLaunchWeek(week: string, compact = false) {
  if (!isLaunchWeek(week)) return "Previous launches";
  const start = Date.parse(week);
  // ICU versions differ on thin spaces around the dash during hydration.
  return (compact ? shortRange : range).formatRange(start, start + 6 * DAY).replace(/\s+/g, " ");
}

/** The previous weekly competition is exactly seven days before the current
 * Wednesday boundary; it is not simply the latest week containing listings. */
export function previousLaunchWeek(current: string) {
  return isLaunchWeek(current) ? new Date(Date.parse(current) - 7 * DAY).toISOString().slice(0, 10) : "";
}

/** Preserve the server's within-week rank and merge successive cursor pages.
 * Only insert empty recent weeks once the full catalogue confirms zero rows. */
export function launchFeedGroups<T extends { releaseWeek?: string }>(items: T[], current: string, counts?: Record<string, number>, includeEmptyRecent = false) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const week = item.releaseWeek ?? "";
    const group = groups.get(week);
    if (group) group.push(item);
    else groups.set(week, [item]);
  }
  if (includeEmptyRecent && counts && isLaunchWeek(current)) {
    if (!counts[current] && !groups.has(current)) groups.set(current, []);
    const previous = previousLaunchWeek(current);
    // Do not put an empty last-week section below a partially loaded current week.
    if (!counts[previous] && !groups.has(previous) && (groups.get(current)?.length ?? 0) >= (counts[current] ?? 0)) groups.set(previous, []);
  }
  return new Map([...groups].sort(([a], [b]) => b.localeCompare(a)));
}
