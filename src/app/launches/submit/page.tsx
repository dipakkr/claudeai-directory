import ResourceFrame from "@/components/directory/ResourceFrame";
import { HomeMembers } from "@/components/directory/HomeHero";
import { LaunchQueueCard, LaunchResults, loadLaunchPanel } from "@/components/directory/HomeLaunches";
import { fetchApi } from "@/lib/api-server";
import type { Metadata } from "next";
import { Suspense } from "react";

import SubmitLaunchClient from "./SubmitLaunchClient";
import { LaunchGuide } from "./LaunchGuide";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { shareImage, listingRobots } from "@/lib/seo";

const TITLE = "Launch Your AI App or MCP Server for Free";
const DESCRIPTION =
  "Launch your Claude app, MCP server, skill or agent on Wednesday with a verified badge or a one-time $29 payment. Get feedback and compete for one of three permanent dofollow links each week.";

const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/launches/submit" },
  openGraph: { images: [shareImage("/launches/submit", TITLE)], title: TITLE, description: DESCRIPTION, url: "/launches/submit" },
  twitter: { card: "summary_large_image", images: [shareImage("/launches/submit", TITLE).url], title: TITLE, description: DESCRIPTION },
};

type Props = { searchParams: Promise<{ finish?: string; payment?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { ...metadata, robots: listingRobots(await searchParams) };
}

export default async function SubmitLaunchPage({ searchParams }: Props) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";
  // Restore a saved listing, including older drafts that still need verification.
  const { finish, payment } = await searchParams;
  const [{ now, schedule, ...results }, week] = await Promise.all([
    loadLaunchPanel(),
    fetchApi<{ summary: { members: { range: number } } }>("/stats/open?days=7", { revalidate: 600, timeoutMs: 2500 }),
  ]);
  return (
    <ResourceFrame>
      <BreadcrumbSchema items={[
        { name: "Home", url: siteUrl },
        { name: "Launches", url: `${siteUrl}/launches` },
        { name: "Submit a launch", url: `${siteUrl}/launches/submit` },
      ]} />
      <SubmitLaunchClient
        finishSlug={finish}
        payment={payment}
        nextLaunchAt={schedule.next_launch_at}
        countdown={<LaunchQueueCard schedule={schedule} now={now} />}
        members={
          <Suspense fallback={<div className="h-9" aria-hidden />}>
            <HomeMembers joinedLast7Days={week?.summary?.members?.range} />
          </Suspense>
        }
        guide={<LaunchGuide leaders={results.apps.length ? <LaunchResults {...results} /> : null} />}
      />
    </ResourceFrame>
  );
}
