"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowDown, CalendarDays, CircleHelp, Link2, Rocket, Trophy } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import shell from "@/components/directory/directory-shell.module.css";
import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";
import { formatLaunchDate, type LaunchSummary } from "@/lib/launch-weeks";
import styles from "./weekly.module.css";

export function NextLaunch({ summary }: { summary: LaunchSummary }) {
  return (
    <span className={styles.next}>
      <CalendarDays size={15} aria-hidden />
      Next launch
      <time dateTime={summary.next_launch_at}>{formatLaunchDate(summary.next_launch_at)} · 00:00 UTC</time>
    </span>
  );
}

export function LaunchInfo({ summary }: { summary: LaunchSummary }) {
  const movingToBoard = useRef(false);
  return (
    <Dialog>
      <div className={styles.launchActions}>
        <Link className={styles.mobileSubmit} href="/launches/submit">Submit a launch</Link>
        <DialogTrigger className={styles.help}><CircleHelp size={15} aria-hidden /> How it works</DialogTrigger>
      </div>
      <DialogContent className={`${shell.tokens} ${styles.guide}`} onCloseAutoFocus={(event) => {
        if (!movingToBoard.current) return;
        movingToBoard.current = false;
        // Returning focus to the trigger would scroll back to the hero.
        event.preventDefault();
        const board = document.getElementById("leaderboard");
        board?.focus({ preventScroll: true });
        board?.scrollIntoView();
      }}>
        <DialogTitle>How launches work</DialogTitle>
        <DialogDescription><NextLaunch summary={summary} /></DialogDescription>
        <div>
          <Rocket size={19} aria-hidden />
          <div>
            <h3>Join the weekly launch</h3>
            <p>Verify our badge to join free or pay ${LAUNCH_LINK_PRICE} once without a badge, including a dofollow link. Voting runs for seven days from Wednesday.</p>
            {summary.queued != null && <p>{summary.queued === 1 ? "1 app is" : `${summary.queued} apps are`} in the queue.</p>}
          </div>
        </div>
        <div>
          <Trophy size={19} aria-hidden />
          <div>
            <h3>Earn a Built with Claude badge</h3>
            <p>The three launches with the most votes earn a badge and a free permanent dofollow link. Get your badge in <Link href="/dashboard?tab=submissions" prefetch={false}>Submissions</Link> after voting closes.</p>
          </div>
        </div>
        <div>
          <Link2 size={19} aria-hidden />
          <div>
            <h3>Keep your listing</h3>
            <p>Every app stays listed. Other makers can upgrade to a dofollow link for a one-time ${LAUNCH_LINK_PRICE} fee after voting ends. Payment never changes the rankings.</p>
          </div>
        </div>
        <DialogClose asChild>
          <a href="#leaderboard" onClick={() => { movingToBoard.current = true; }}>
            View leaderboard <ArrowDown size={15} aria-hidden />
          </a>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
