import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UpvotePill } from "@/components/launches/UpvotePill";
import { LaunchLogo } from "@/components/launches/LaunchListRow";

import { DiscussionAvatar } from "@/components/discussion/Discussion";
import type { PublicProfile, ShowcaseProject } from "@/types";

function Card({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-border pb-2">
      <div className="flex items-center justify-between px-2 py-2">
        <h2 className="font-sans text-sm font-semibold text-foreground">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          {linkLabel}
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="pt-1">{children}</div>
    </section>
  );
}

/** Right column of /feed: live launches and members, so the page always has something to explore. */
export function FeedSidebar({ launches, members }: { launches: ShowcaseProject[]; members: PublicProfile[] }) {
  return (
    <aside className="hidden space-y-5 xl:sticky xl:top-24 xl:block">
      {launches.length > 0 && (
        <Card title="Top launches" href="/launches" linkLabel="All launches">
          <ul>
            {launches.map((project) => (
              <li key={project.id}>
                <Link href={`/launches/${encodeURIComponent(project.id)}`} data-launch-impression={project.id} data-surface="feed_sidebar" className="group flex items-center gap-2.5 rounded-lg px-2 py-2.5 transition-colors hover:bg-card">
                  <LaunchLogo project={project} size="row" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-snug [overflow-wrap:anywhere] text-foreground group-hover:text-primary">{project.title}</span>
                    <span className="mt-0.5 line-clamp-1 text-[13px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">{project.tagline || project.category}</span>
                  </span>
                  <UpvotePill count={project.upvotes} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {members.length > 0 && (
        <Card title="New members" href="/members" linkLabel="Meet them">
          <ul>
            {members.slice(0, 4).map((m) => (
              <li key={m.username}>
                <Link href={`/u/${m.username}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-card">
                  <DiscussionAvatar src={m.avatar} name={m.name || m.username} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{m.name || m.username}</span>
                    <span className="block truncate text-xs text-muted-foreground">@{m.username}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

    </aside>
  );
}
