"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUp, ArrowUpRight, Rocket } from "lucide-react";
import { api } from "@/lib/api";
import { publicLaunches } from "@/lib/home-community";
import { LaunchVoteButton, type LaunchVoteState } from "@/components/launches/LaunchVoteButton";
import { LaunchLogo } from "@/components/launches/LaunchListRow";
import type { ShowcaseProject } from "@/types";
import styles from "./hero-launch-feed.module.css";

function launchDate(project: ShowcaseProject) {
  const date = new Date(project.listed_at || project.created_at);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export default function HeroLaunchFeed({ initialProjects }: { initialProjects: ShowcaseProject[] }) {
  const panel = useRef<HTMLElement>(null);
  const [burst, setBurst] = useState<{ x: number; y: number; key: number } | null>(null);
  const [votePopoverOpen, setVotePopoverOpen] = useState(false);
  const [votes, setVotes] = useState<Record<string, LaunchVoteState>>({});
  const { data, isError, isFetchedAfterMount } = useQuery({
    queryKey: ["showcase", "hero-live"],
    queryFn: () => api.get<ShowcaseProject[]>("/showcase", { limit: 100 }),
    initialData: initialProjects,
    initialDataUpdatedAt: 0,
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });
  const projects = publicLaunches(data).slice(0, 12);
  const live = isFetchedAfterMount && !isError;
  const scrolling = projects.length > 8;

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    let onScreen = false;
    const update = () => { element.dataset.visible = String(onScreen && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let next: number;
    let fade: number;
    let previous = "";
    const emit = () => {
      // Decorative emphasis only: counts and recorded votes stay unchanged.
      if (!document.hidden && !motion.matches && element.dataset.visible === "true" && element.dataset.paused !== "true") {
        const feed = element.querySelector(`.${styles.feed}`)?.getBoundingClientRect();
        const bounds = element.getBoundingClientRect();
        const candidates = Array.from(element.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"))
          .map(button => ({ button, rect: button.getBoundingClientRect() }))
          .filter(({ button, rect }) => !button.disabled && button.getAttribute("aria-label") !== previous && feed &&
            rect.top > Math.max(feed.top + 64, 64) && rect.bottom < Math.min(feed.bottom - 20, window.innerHeight));
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        if (target) {
          previous = target.button.getAttribute("aria-label") || "";
          setBurst({ x: target.rect.left + target.rect.width / 2 - bounds.left, y: target.rect.top + 8 - bounds.top, key: Date.now() });
          fade = window.setTimeout(() => setBurst(null), 1800);
        }
      }
      next = window.setTimeout(emit, 7000 + Math.random() * 4000);
    };
    next = window.setTimeout(emit, 3000);
    return () => { window.clearTimeout(next); window.clearTimeout(fade); };
  }, []);

  return (
    <aside ref={panel} className={styles.panel} aria-label="Community app launches" data-paused={votePopoverOpen || Object.values(votes).some(vote => vote.pending)}>
      <div className={styles.controls}>
        <span className={`${styles.status} ${live ? styles.live : ""}`} title={live ? "Connected to the launch feed. Refreshes every minute." : "Showing the latest available launches."}>
          <i aria-hidden="true" />{live ? "Live" : isError ? "Offline" : "Latest"}
        </span>
      </div>

      <div className={styles.feed}>
        {projects.length > 0 ? <div className={`${styles.track} ${scrolling ? styles.scrolling : ""}`}>
          {(scrolling ? [false, true] : [false]).map(duplicate => (
            <ol key={String(duplicate)} className={styles.rows} aria-hidden={duplicate || undefined}>
              {projects.map(project => {
                const date = launchDate(project);
                return <li key={project.id} className={styles.card}>
                  <Link href={`/launches/${encodeURIComponent(project.id)}`} className={styles.appLink} tabIndex={duplicate ? -1 : undefined}>
                    <LaunchLogo project={project} size="sm" />
                    <span className={styles.cardCopy}>
                      <span className={styles.cardTitle}><span>{project.title}</span>{date && <time dateTime={project.listed_at || project.created_at} title={date}>{date.replace(/, \d{4}$/, "")}</time>}</span>
                      <span className={styles.pitch}>{project.tagline?.trim() || project.description}</span>
                    </span>
                  </Link>
                  <LaunchVoteButton project={project} placement="home_hero" compact tabIndex={duplicate ? -1 : undefined}
                    voteState={votes[project.id]}
                    onVoteStateChange={state => setVotes(current => ({ ...current, [project.id]: state }))}
                    onGateOpenChange={setVotePopoverOpen}
                  />
                </li>;
              })}
            </ol>
          ))}
        </div> : <div className={styles.empty}><Rocket size={28} aria-hidden="true" /><p>{isError ? "Launches are temporarily unavailable." : "Your next launch could be here."}</p><Link href="/launches/submit">Share your app <ArrowUpRight size={14} /></Link></div>}
      </div>

      {burst && <span key={burst.key} className={styles.voteBurst} style={{ left: burst.x, top: burst.y }} aria-hidden="true">
        {[0, 1, 2].map(index => <i key={index}><ArrowUp size={13} strokeWidth={2.5} /></i>)}
      </span>}
    </aside>
  );
}
