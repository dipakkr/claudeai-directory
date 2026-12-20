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
