import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UpvotePill } from "@/components/launches/UpvotePill";
import { LaunchLogo } from "@/components/launches/LaunchListRow";

import { DiscussionAvatar } from "@/components/discussion/Discussion";
import { COMMUNITY_LABEL } from "@/lib/community-count";
import type { PublicProfile, ShowcaseProject } from "@/types";

function Card({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between px-4 pt-4">
        <h2 className="font-sans text-sm font-semibold text-foreground">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          {linkLabel}
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="px-2 pb-2 pt-2">{children}</div>
    </section>
  );
}

/** Right column of /feed: live launches and members, so the page always has something to explore. */
export function FeedSidebar({ launches, members }: { launches: ShowcaseProject[]; members: PublicProfile[] }) {
  return (
    <aside className="hidden space-y-3 xl:sticky xl:top-24 xl:block">
      {launches.length > 0 && (
        <Card title="Trending launches" href="/launches" linkLabel="All launches">
          <ul>
            {launches.map((project) => (
              <li key={project.id}>
                <Link href={`/launches/${encodeURIComponent(project.id)}`} data-launch-impression={project.id} data-surface="feed_sidebar" className="group flex items-center gap-2.5 rounded-lg px-2 py-2.5 transition-colors hover:bg-background">
                  <LaunchLogo project={project} size="row" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-snug [overflow-wrap:anywhere] text-foreground group-hover:text-primary">{project.title}</span>
                    <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">{project.tagline || project.category}</span>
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
          <div className="px-2 pb-2">
            <div className="flex -space-x-2">
              {members.slice(0, 8).map((m) => (
                <Link key={m.username} href={`/u/${m.username}`} title={m.name || m.username} className="rounded-full ring-2 ring-card transition-transform hover:z-10 hover:-translate-y-0.5">
                  <DiscussionAvatar src={m.avatar} name={m.name || m.username} />
                </Link>
              ))}
            </div>
            <Link href="/members" className="mt-3 inline-flex items-center gap-1 text-xs leading-5 text-muted-foreground hover:text-foreground">
              {COMMUNITY_LABEL} · View profiles <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      )}

      <p className="px-1 text-[12px] leading-5 text-muted-foreground/70">
        Be specific, show your work rather than just a link, and skip repeated self-promotion.
      </p>
    </aside>
  );
}
