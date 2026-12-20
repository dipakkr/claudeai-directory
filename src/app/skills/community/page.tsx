import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { loadSkills } from "@/lib/server/skills";
import { loadOrders } from "@/lib/server/rankings";
import { loadPluginParts } from "@/lib/server/plugin-parts";
import { partsToItems } from "@/lib/directory";
import { listingRobots } from "@/lib/seo";
import SkillsClient from "../SkillsClient";

type ListingParams = Promise<{ category?: string; search?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: ListingParams }): Promise<Metadata> {
  const params = await searchParams;
  return { title: "Community skills | Claude Directory", description: "Browse community-built skills for coding, research, testing and more.", alternates: { canonical: "/skills/community" }, ...shareMetadata("/skills/community", "Community skills | Claude Directory"), robots: listingRobots(params) };
}

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: ListingParams;
}) {
  const params = await searchParams;
  // Whole index; filtering happens client-side in the ranked list.
  // Rankings are optional; an unavailable ranking endpoint must not hold the
  // whole catalog behind a 15-second loader. buildOrders supplies the fallback.
  const [initialData, ranked, parts] = await Promise.all([loadSkills(), loadOrders("skill", 1500), loadPluginParts("skills")]);

  return (
    <SkillsClient
      initialData={initialData}
      initialParams={{ category: params.category, search: params.search }}
      ranked={ranked}
      pluginSkills={partsToItems(parts)}
    />
  );
}
