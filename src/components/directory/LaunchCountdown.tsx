"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./home-launches.module.css";

export default function LaunchCountdown({ next, initialTime }: { next: string; initialTime: number }) {
  const [now, setNow] = useState(initialTime);
  const router = useRouter();
  const launch = Date.parse(next);

  useEffect(() => {
    // Follow the same publication grace period as the weekly leaderboard.
    const timer = window.setTimeout(() => router.refresh(), Math.max(0, launch - Date.now() + 62_000));
    const tick = () => setNow(Date.now());
    const interval = window.setInterval(tick, 15_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [launch, router]);

  const minutes = Math.ceil((launch - now) / 60_000);
  if (minutes <= 0) return <strong className={styles.countdown}>Launching now</strong>;
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  return (
    <>
      <span className={styles.label}>Next launch in</span>
      <strong className={styles.countdown} role="timer">
        {days > 0 && <span>{days}<small>d</small></span>}
        <span>{String(hours).padStart(2, "0")}<small>h</small></span>
        <span>{String(mins).padStart(2, "0")}<small>m</small></span>
      </strong>
    </>
  );
}
