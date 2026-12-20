import Link from "next/link";
import HomeMemberPortrait from "@/components/directory/HomeMemberPortrait";
import { fetchApi } from "@/lib/api-server";
import { withTimezone } from "@/lib/jsonld";
import type { PublicProfile } from "@/types";

const limit = 4;
const joinDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const joinTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export async function RecentMembers({ since }: { since?: string }) {
  const data = await fetchApi<{ members: PublicProfile[] }>(`/users?per_page=${limit}&sort=recent`, {
    revalidate: 0, timeoutMs: 1500,
  });
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const recent = data?.members.slice(0, limit).flatMap(member => {
    const joined = new Date(withTimezone(member.created_at));
    if (!member.username || !(joined <= now) || (since && joined.toISOString().slice(0, 10) < since)) return [];
    return [{ member, joined }];
  });

  if (!recent?.length) {
    return (
      <p className="mt-3 text-sm text-muted-foreground">
        {data ? "No new public profiles in this period." : "Recent profiles are temporarily unavailable."}
      </p>
    );
  }
  return (
    <ul aria-label="Recently joined members" className="mt-3 grid gap-3 @min-[340px]:grid-cols-2 @min-[780px]:grid-cols-4">
      {recent.map(({ member, joined }) => {
        const name = member.name?.trim() || member.username;
        const date = joined.toISOString();
        return (
          <li key={member.username} className="min-w-0">
            <Link href={`/u/${encodeURIComponent(member.username)}`} prefetch={false}
              className="group flex min-h-10 items-center gap-2.5 rounded-md" title={`${name} (@${member.username})`}>
              <span className="shrink-0 rounded-full bg-primary [--member-avatar:34px]">
                <HomeMemberPortrait avatar={member.avatar} initial={name[0].toUpperCase()} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium text-foreground group-hover:text-primary">{name}</span>
                <time className="block text-[11px] text-muted-foreground" dateTime={date}>
                  Joined {date.startsWith(today) ? `${joinTime.format(joined)} UTC` : joinDate.format(joined)}
                </time>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
