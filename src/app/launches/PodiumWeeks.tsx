"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { formatLaunchWeek } from "@/lib/launch-weeks";
import styles from "./podium.module.css";

export default function PodiumWeeks({ week, older, newer }: { week: string; older?: string; newer?: string }) {
  const params = useSearchParams();
  function arrow(target: string | undefined, previous: boolean) {
    const icon = previous ? <ChevronLeft size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />;
    const label = previous ? "Previous launch week" : "Next launch week";
    if (!target) return <span aria-hidden>{icon}</span>;
    const query = new URLSearchParams(params);
    query.set("week", target);
    return <Link href={`/launches?${query}`} aria-label={label} title={formatLaunchWeek(target)}
      scroll={false} prefetch={false}>{icon}</Link>;
  }
  return (
    <nav className={styles.weeks} aria-label="Podium weeks">
      {arrow(older, true)}
      <time dateTime={week} aria-live="polite">{formatLaunchWeek(week)}</time>
      {arrow(newer, false)}
    </nav>
  );
}
