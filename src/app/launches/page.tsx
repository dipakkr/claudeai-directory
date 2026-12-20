import type { Metadata } from "next";
import { listingRobots } from "@/lib/seo";
import { launchCatalogueFilters, launchCataloguePage, readLaunchCatalogue } from "@/lib/server/launch-catalogue";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import { fetchApi } from "@/lib/api-server";
import { launchSchedule, type LaunchSummary } from "@/lib/launch-weeks";
import LaunchHero from "./LaunchHero";
import ShowcaseClient from "./ShowcaseClient";

type Props = { searchParams: Promise<Partial<Record<"search" | "filter" | "topic" | "week", string | string[]>>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { robots: listingRobots(await searchParams) };
}

export default async function ShowcasePage({ searchParams }: Props) {
  const params = await searchParams;
  const criteria = launchCatalogueFilters({
    search: Array.isArray(params.search) ? params.search[0] : params.search,
    filter: Array.isArray(params.filter) ? params.filter[0] : params.filter,
    week: (Array.isArray(params.week) ? params.week[0] : params.week) || "all",
    topic: Array.isArray(params.topic) ? params.topic[0] : params.topic,
  });
  const [projects, summary] = await Promise.all([
    readLaunchCatalogue(),
    fetchApi<LaunchSummary>("/showcase/weekly/summary", { revalidate: 0, timeoutMs: 1500 }),
  ]);
  const initialData = projects ? launchCataloguePage(projects, criteria) : null;

  const schedule = summary?.next_launch_at ? summary : launchSchedule();
  const listing = (
    <ShowcaseClient
      key={criteria.week}
      summary={schedule}
      initialData={initialData}
      initialFilters={criteria}
      builderPreview={directoryLayoutEnabled}
    />
  );
  return directoryLayoutEnabled ? (
    <DirectoryShell>
      <LaunchHero projects={projects ?? []} board={initialData?.board} summary={schedule} />
      {listing}
    </DirectoryShell>
  ) : listing;
}
