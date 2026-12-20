import ResourceFrame from "@/components/directory/ResourceFrame";
import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import type { Metadata } from "next";
import { Suspense } from "react";
import { serverFetch } from "@/lib/server/api";
import MembersClient from "./MembersClient";
import { memberPreview, MEMBER_PREVIEW_PARAMS, MEMBERS_SEARCH_LIMIT, type MemberFilters, type MembersResponse } from "@/hooks/use-members";
import { shareImage, listingRobots } from "@/lib/seo";

export const dynamic = "force-dynamic";

const metadata: Metadata = {
  title: "Claude Community Members",
  description:
    "Meet the Claude AI community: builders, researchers, and enthusiasts. Browse member profiles, find collaborators, and discover what people are building.",
  openGraph: {
    images: [shareImage("/members", "Members: Claude Directory Community")],
    title: "Members: Claude Directory Community",
    description:
      "Meet the people building with Claude AI. Browse member profiles and connect with the community.",
    url: "/members",
    siteName: "Claude Directory",
    type: "website",
  },
  twitter: {
    images: [shareImage("/members", "Members: Claude Directory Community").url],
    card: "summary_large_image",
    title: "Members: Claude Directory Community",
    description: "Meet the Claude AI community: builders, researchers, and enthusiasts.",
  },
  alternates: { canonical: "/members" },
};

type SearchParams = { search?: string | string[]; sort?: string | string[] };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  return { ...metadata, robots: listingRobots(await searchParams) };
}

export default async function MembersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { search, sort } = await searchParams;
  const initialFilters: MemberFilters = {
    search: (Array.isArray(search) ? search[0] : search)?.trim().slice(0, MEMBERS_SEARCH_LIMIT) ?? "",
    sort: sort === "name" ? "name" : "recent",
  };
  const query = new URLSearchParams(MEMBER_PREVIEW_PARAMS);
  const data = (await serverFetch(`/users?${query}`, { cache: "no-store" }).catch(
    () => null
  )) as MembersResponse | null;

  return (
    <ResourceFrame className="min-h-screen bg-background">
      <Suspense>
        <MembersClient initialData={data && memberPreview(data)} initialFilters={initialFilters} builderPreview={directoryLayoutEnabled} />
      </Suspense>
    </ResourceFrame>
  );
}
