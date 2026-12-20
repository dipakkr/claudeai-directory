import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck } from "lucide-react";

import { weeklyAwardRank } from "@/lib/weekly-badge";
import { faviconFor } from "@/lib/directory";
import LaunchLogoImage from "./LaunchLogoImage";
import { launchTheme } from "@/lib/launch-theme";
import type { ShowcaseProject } from "@/types";
import styles from "./launch-row.module.css";

export const launchCategory = (p: ShowcaseProject) => p.category?.trim() || p.tech_stack?.[0]?.trim() || "Claude app";
const pitch = (p: ShowcaseProject) => p.tagline?.trim() || p.description.trim();

export function FeaturedTag() {
  return <span className="shrink-0 rounded-[4px] border border-primary/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-primary">Featured</span>;
}

/** The launch's logo on a tile tinted with its theme colour (same colour as its share card). */
export function LaunchLogo({ project, size = "md" }: { project: ShowcaseProject; size?: "sm" | "md" | "row" }) {
  const src = project.logo_url || faviconFor(project.app_url || project.demo_url) || project.images?.[0];
  const box = size === "sm" ? "h-7 w-7 rounded-[6px] text-xs" : size === "row" ? "h-10 w-10 rounded-[10px] text-sm" : "h-11 w-11 rounded-[10px] text-base";
  const theme = launchTheme(project.id);
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden border font-semibold ${box}`}
      style={{ background: `linear-gradient(180deg, ${theme.top}, ${theme.bottom})`, borderColor: `${theme.accent}40`, color: theme.accent }}
    >
      <LaunchLogoImage key={src} src={src} fallback={project.title.trim()[0]?.toUpperCase() || "L"} />
    </span>
  );
}

/** Green "▲ +N today": upvotes the launch got today. Nothing when there are none. */
export function TodayDelta({ upvotes = 0, className = "" }: { upvotes?: number; className?: string }) {
  if (upvotes <= 0) return null;
  return <span className={`inline-flex items-center font-mono text-[12px] text-green-600 dark:text-green-400 ${className}`}>▲ +{upvotes} today</span>;
}

export function LaunchListRow({
  project,
  rank,
  impressions = 0,
  upvotesToday = 0,
  right,
  surface,
  compact = false,
}: {
  project: ShowcaseProject;
  rank: number;
  impressions?: number;
  upvotesToday?: number;
  right: ReactNode;
  surface: string;
  compact?: boolean;
}) {
  const metadata = [...new Set([project.category, ...(project.topics ?? [])].map(label => label?.trim()).filter(Boolean))];
  const slug = encodeURIComponent(project.id);
  const award = weeklyAwardRank(project);
  const titleId = `launch-title-${slug}`;
  return (
    <li data-launch-impression={project.id} data-surface={surface} className={styles.row}>
      <div className={styles.layout}>
        <Link prefetch={compact ? false : undefined} href={`/launches/${slug}`} className={styles.details} aria-labelledby={titleId}>
          <span className={styles.logo}><LaunchLogo project={project} /></span>
          <div className={styles.summary}>
            <div className={styles.title}>
              <h3 id={titleId}><span className={styles.rank}><span className="sr-only">Rank </span>{rank}.</span> {project.title}</h3>
              {(project.badge_verified || project.admin_verified) && (
                <BadgeCheck size={16} className="shrink-0 fill-amber-400 text-background" aria-label={project.admin_verified ? "Listing verified" : "Badge verified"} />
              )}
            </div>
            <p>{pitch(project)}</p>
            {(award || metadata.length > 0 || project.featured || project.promoted || upvotesToday > 0 || impressions > 0) && (
              <div className={styles.meta}>
                {award && <span className="font-semibold text-foreground">#{award} Launch of the Week</span>}
                {metadata.map(label => <span key={label} className={styles.chip}>{label}</span>)}
                {project.featured && <span>Featured</span>}
                {project.promoted && <span>Promoted</span>}
                <TodayDelta upvotes={upvotesToday} />
                {impressions > 0 && <span>{impressions.toLocaleString("en-US")} impressions</span>}
              </div>
            )}
          </div>
        </Link>
        <div className={styles.vote}>{right}</div>
      </div>
    </li>
  );
}

/**
 * One-line launch row (DevHunt-style), shared by the homepage MCP launches tab and Related launches:
 * rank, logo, "Name · pitch", today's activity, and an action on the right. The whole row links.
 */
export function LaunchLineRow({
  project,
  rank,
  surface,
  right,
  upvotesToday = 0,
}: {
  project: ShowcaseProject;
  rank: number;
  surface: string;
  right: ReactNode;
  upvotesToday?: number;
}) {
  return (
    <li data-launch-impression={project.id} data-surface={surface} className="group -mx-3 flex items-center gap-4 rounded-[8px] px-3 py-3.5 transition-colors hover:bg-foreground/[0.05]">
      <Link href={`/launches/${encodeURIComponent(project.id)}`} className="flex min-w-0 flex-1 items-center gap-4">
        <span className={`hidden w-6 shrink-0 font-mono text-[13px] tabular-nums sm:block ${rank <= 3 ? "text-primary" : "text-muted-foreground"}`}>{rank}</span>
        <LaunchLogo project={project} size="row" />
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <span className="min-w-0 truncate text-[15px]">
            <span className="text-foreground transition-colors group-hover:text-primary">{project.title}</span>
            <span className="text-muted-foreground"> · {pitch(project)}</span>
          </span>
          {project.featured && <FeaturedTag />}
          {project.promoted && (
            <span className="shrink-0 rounded-[4px] border border-primary/40 px-1.5 py-px font-mono text-[10px] uppercase tracking-[0.1em] text-primary">Promoted</span>
          )}
        </span>
        <TodayDelta upvotes={upvotesToday} className="hidden shrink-0 sm:inline-flex" />
      </Link>
      {right}
    </li>
  );
}
