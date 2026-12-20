import Link from "next/link";
import { ArrowRight, BadgeCheck, Plus } from "lucide-react";
import { LaunchVoteButton } from "@/components/launches/LaunchVoteButton";
import { LaunchLogo, launchCategory, TodayDelta } from "@/components/launches/LaunchListRow";
import { rankedLaunches } from "@/lib/home-community";
import type { ShowcaseProject } from "@/types";
import styles from "./home-launches.module.css";

const addedDateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function AddedDate({ project }: { project: ShowcaseProject }) {
  const date = [project.listed_at, project.created_at]
    .map(value => {
      if (!value) return null;
      // Legacy API timestamps omit the UTC suffix.
      const timestamp = value.includes("T") && !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? `${value}Z` : value;
      return new Date(timestamp);
    })
    .find(value => value && Number.isFinite(value.getTime()));
  if (!date) return null;
  return <time className={styles.added} dateTime={date.toISOString()}>Added {addedDateFormat.format(date)}</time>;
}

export default function HomeLaunches({
  projects,
  unavailable,
  upvotesToday = {},
}: {
  projects: ShowcaseProject[];
  unavailable: boolean;
  upvotesToday?: Record<string, number>;
}) {
  // Keep the shared ranking within each group, but verified launches lead the homepage.
  const shownProjects = rankedLaunches(projects)
    .sort((a, b) => Number(Boolean(b.badge_verified || b.admin_verified)) - Number(Boolean(a.badge_verified || a.admin_verified)))
    .slice(0, 10);

  return (
    <section id="launches" aria-labelledby="launches-heading" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2 id="launches-heading">Top launches</h2>
          <p>Discover standout products from the Claude community.</p>
        </div>
        <Link href="/launches/submit" className={styles.submit}>
          <Plus size={16} aria-hidden="true" /> Submit a launch
        </Link>
      </div>

      <div className={styles.feed}>
        <div className={styles.feedHeading}>
          <span>Community picks</span>
          <span>Top 10</span>
        </div>
        <ol className={styles.list}>
          {shownProjects.map((project, index) => {
            const maker = project.author_name || project.author_username;
            const tags = [...new Set([launchCategory(project), project.topics?.[0]].filter(Boolean))];
            return (
              <li key={project.id} className={styles.row} data-launch-impression={project.id} data-surface="home">
                <Link href={`/launches/${encodeURIComponent(project.id)}`} className={styles.product}>
                  <span className={styles.logo}><LaunchLogo project={project} /></span>
                  <div className={styles.details}>
                    <div className={styles.titleLine}>
                      <h3><span className={styles.rank}>{index + 1}.</span> {project.title}</h3>
                      {(project.badge_verified || project.admin_verified) && <BadgeCheck size={16} className={styles.verified} aria-label={project.admin_verified ? "Listing verified" : "Badge verified"} />}
                      {project.featured && <span className={styles.badge}>Featured</span>}
                      {project.promoted && <span className={styles.badge}>Promoted</span>}
                    </div>
                    <span className={styles.tagline}>{project.tagline?.trim() || project.description.trim()}</span>
                    <span className={styles.meta}>
                      {tags.map(tag => <span key={tag} className={styles.tag}>{tag}</span>)}
                      {maker && <span className={styles.maker}>by {maker}</span>}
                      <AddedDate project={project} />
                      <TodayDelta upvotes={upvotesToday[project.id]} />
                    </span>
                  </div>
                </Link>
                <div className={styles.vote}>
                  <LaunchVoteButton project={project} placement="home_built_with_claude" />
                </div>
              </li>
            );
          })}
        </ol>
        {!shownProjects.length && <p className={styles.empty}>{unavailable ? "Launches are temporarily unavailable. Please try again shortly." : "Your product could be first. Submit a launch to share it with the community."}</p>}
        <Link href="/launches" className={styles.all}>Explore all launches <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
