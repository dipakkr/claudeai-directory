import { isLaunchWeek, launchSchedule } from "@/lib/launch-weeks";
import type { ShowcaseProject } from "@/types";

/** Only a closed, server-awarded result can be featured on another site. */
export function weeklyAwardRank(app: ShowcaseProject): 1 | 2 | 3 | null {
  const { launch_week: week, weekly_rank: rank } = app;
  if (app.status !== "listed" || app.weekly_winner !== true) return null;
  if (typeof week !== "string" || !isLaunchWeek(week) || week >= launchSchedule().current_week) return null;
  return rank === 1 || rank === 2 || rank === 3 ? rank : null;
}
