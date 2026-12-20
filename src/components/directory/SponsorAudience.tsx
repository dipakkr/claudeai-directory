"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Pulse } from "@/components/home/HomePulse";
import { api } from "@/lib/api";
import styles from "./home-sponsor-slot.module.css";

const MINUTE = 60_000;
const number = new Intl.NumberFormat("en-US");

export function AudienceCounts({ pulse, now }: { pulse?: Pulse; now: number }) {
  const visitors = pulse?.stats?.visitors_24h;
  const age = now - Date.parse(pulse?.generated_at ?? "");
  if (visitors == null || !Number.isSafeInteger(visitors) || visitors < 0 ||
      !Number.isFinite(age) || age < -MINUTE || age > 15 * MINUTE) return null;

  return (
    <Link href="/stats" prefetch={false} className={styles.audience} title="Visitors in the last 24 hours. View directory stats.">
      <span>
        <span className={styles.visitorDot} aria-hidden="true" />
        <strong>{number.format(visitors)}</strong> online today<span className="sr-only"> (last 24 hours)</span>
      </span>
    </Link>
  );
}

export default function SponsorAudience() {
  const { data: pulse } = useQuery({
    queryKey: ["stats", "pulse"],
    queryFn: () => api.get<Pulse>("/stats/pulse"),
    staleTime: MINUTE,
    refetchInterval: MINUTE,
    retry: false,
  });

  // Age out the last successful reading if the connection drops.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      timer = window.setTimeout(tick, MINUTE - time % MINUTE);
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return now === null ? null : <AudienceCounts pulse={pulse} now={now} />;
}
