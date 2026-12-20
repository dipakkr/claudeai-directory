import Link from "next/link";
import { Triangle } from "lucide-react";
import DirectoryHero from "@/components/directory/DirectoryHero";
import { LaunchLogo } from "@/components/launches/LaunchListRow";
import { LaunchRank } from "@/components/launches/LaunchRank";
import type { LaunchBoard, RankedProject } from "@/lib/server/launch-board";
import { topLaunches } from "@/lib/server/launch-catalogue";
import type { LaunchSummary } from "@/lib/launch-weeks";
import { COMMUNITY_SIZE } from "@/lib/community-count";
import type { ShowcaseProject } from "@/types";
import { LaunchInfo, NextLaunch } from "./LaunchInfo";
import styles from "./podium.module.css";

function Place({ place, app }: { place: number; app?: RankedProject }) {
  const votes = app?.weekly_upvotes ?? app?.upvotes ?? 0;
  const rank = <LaunchRank place={place} className={styles.rank} />;
  return (
    <li className={styles.place} data-rank={place} aria-hidden={!app || undefined}>
      {app ? (
        <Link href={`/launches/${encodeURIComponent(app.id)}`} prefetch={false} title={app.title}>
          <span className={styles.award}>
            <span className={styles.badge}><LaunchLogo project={app} /></span>
            <span className={styles.plinth} aria-hidden />
          </span>
          <span className={styles.step}>
            {rank}
            <strong>{app.title}</strong>
            <span className={styles.votes}>
              <Triangle size={10} fill="currentColor" aria-hidden />{votes.toLocaleString("en-US")} {votes === 1 ? "upvote" : "upvotes"}
            </span>
          </span>
        </Link>
      ) : <span className={styles.step}>{rank}</span>}
    </li>
  );
}

export default function LaunchHero({ projects, board, summary }: {
  projects: ShowcaseProject[];
  board?: LaunchBoard;
  summary: LaunchSummary;
}) {
  const { apps } = topLaunches(projects, board?.selected);

  return (
    <DirectoryHero
      section="launches"
      label="Launches"
      title={<>Launch to a <span>{COMMUNITY_SIZE} community.</span></>}
      description={<NextLaunch summary={summary} />}
      actions={<LaunchInfo summary={summary} />}
    >
      <section className={styles.podium} aria-label="Top launches by week">
        {apps.some(app => app.launch_week && !app.weekly_rank) && <p className={styles.status}>Provisional weekly standings</p>}
        <div className={styles.stage}>
          {!apps.length && <p className={styles.empty}>{board ? "No podium results for this week." : "Launch rankings are temporarily unavailable."}</p>}
          <ol aria-label="Top launches">
            {[1, 2, 3].map((place) => <Place key={place} place={place} app={apps.find(app => app.boardRank === place)} />)}
          </ol>
        </div>
      </section>
    </DirectoryHero>
  );
}
