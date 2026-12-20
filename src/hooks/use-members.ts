import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { PublicProfile } from "@/types";

export const MEMBERS_PAGE_SIZE = 24;
export const MEMBER_PREVIEW_LIMIT = 9;
export const MEMBER_PREVIEW_PARAMS = { page: "1", per_page: String(MEMBER_PREVIEW_LIMIT), sort: "recent" };
export const MEMBERS_SEARCH_LIMIT = 100;
export type MemberSort = "recent" | "name";
export type MemberFilters = { search: string; sort: MemberSort };

export interface MembersResponse {
  members: PublicProfile[];
  total: number;
}

export function memberPreview({ members, total }: MembersResponse): MembersResponse {
  return { members: members.slice(0, MEMBER_PREVIEW_LIMIT), total };
}

export function memberPageParams({ search, sort }: MemberFilters, page: number) {
  return {
    page: String(page),
    per_page: String(MEMBERS_PAGE_SIZE),
    sort,
    ...(search ? { search } : {}),
  };
}

function memberKey(member: PublicProfile) {
  return member.id || member.username;
}

export function uniqueMembers(pages: MembersResponse[]) {
  const members = new Map<string, PublicProfile>();
  for (const page of pages) {
    for (const member of page.members) {
      const key = memberKey(member);
      if (!members.has(key)) members.set(key, member);
    }
  }
  return Array.from(members.values());
}

function nextMemberPage(lastPage: MembersResponse, pages: MembersResponse[], lastPageParam: number) {
  if (!lastPage.members.length) return undefined;
  const previous = new Set(uniqueMembers(pages.slice(0, -1)).map(memberKey));
  const added = new Set(lastPage.members.map(memberKey).filter((key) => !previous.has(key))).size;
  // Older anonymous endpoints return page one even when asked for later pages.
  if (added === 0 || previous.size + added >= lastPage.total) return undefined;
  return lastPageParam + 1;
}

// Share the signed-in first request while allowing the portrait strip to refresh independently.
export const recentMembersQuery = {
  queryKey: ["members", "directory", "recent"],
  queryFn: () => api.get<MembersResponse>("/users", memberPageParams({ search: "", sort: "recent" }, 1)),
  staleTime: 30_000,
};

export function useMembers(filters: MemberFilters, canBrowse: boolean, preview: MembersResponse | null) {
  return useInfiniteQuery({
    // The public preview is shorter than a full page. Start at page one after sign-in.
    queryKey: canBrowse ? ["members", "directory", filters.search, filters.sort] : ["members", "preview"],
    queryFn: ({ pageParam, client }) => {
      if (!canBrowse) return api.get<MembersResponse>("/users", MEMBER_PREVIEW_PARAMS).then(memberPreview);
      if (pageParam === 1 && !filters.search && filters.sort === "recent") {
        return client.fetchQuery(recentMembersQuery);
      }
      return api.get<MembersResponse>("/users", memberPageParams(filters, pageParam));
    },
    initialPageParam: 1,
    getNextPageParam: canBrowse ? nextMemberPage : () => undefined,
    initialData: !canBrowse && preview ? { pages: [preview], pageParams: [1] } : undefined,
    refetchInterval: canBrowse ? false : 60_000,
    staleTime: 30_000,
    retry: 1,
  });
}
