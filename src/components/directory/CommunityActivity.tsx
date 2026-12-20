"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { Pulse } from "@/components/home/HomePulse";
import { api } from "@/lib/api";
import { describePulseEvent, pulseEventAge } from "@/lib/pulse-ticker";

const minute = 60_000;

export function ActivityLine({ pulse, now, index }: { pulse: Pulse; now: number; index: number }) {
  const age = now - Date.parse(pulse.generated_at);
  if (!Number.isFinite(age) || age < -minute || age > 2 * minute) return null;
  const events = (Array.isArray(pulse.events) ? pulse.events : []).filter(item => {
    if (!item?.who || typeof item.href !== "string" || !item.href.startsWith("/") || item.href.startsWith("//") || item.href.includes("\\")) return false;
    const elapsed = now - Date.parse(item.at);
    return elapsed >= 0 && elapsed < 24 * 60 * minute;
  });
  const event = events.length ? events[index % events.length] : null;
  if (!event) return null;
  const message = describePulseEvent(event);
  return (
    <aside aria-label="Community activity" className="mt-4 overflow-hidden rounded-[10px] border border-border">
      <Link href={event.href} prefetch={false} title={message.what || undefined}
        className="group relative isolate flex min-h-14 items-center gap-2 overflow-hidden px-4 py-2 text-[13px] text-muted-foreground focus-visible:outline-offset-[-2px]! sm:min-h-11">
        <span aria-hidden className="pulse-glow pointer-events-none absolute inset-0 -z-10 opacity-60" />
        <span aria-hidden className="font-mono text-primary">&gt;</span>
        <span className="min-w-0 leading-5 wrap-anywhere sm:truncate">
          <span className="text-foreground">{message.who}</span> {message.verb}
          {message.what && <span className="text-primary group-hover:underline"> {message.what}</span>}
          <time dateTime={event.at} className="whitespace-nowrap text-muted-foreground"> · {pulseEventAge({ ...event, source: "real" }, now)}</time>
        </span>
        <span aria-hidden className="ml-auto h-3.5 w-1.5 shrink-0 bg-muted-foreground/70 motion-safe:animate-pulse" />
      </Link>
    </aside>
  );
}

export default function CommunityActivity() {
  // The homepage's sponsor audience already refreshes this same query every minute.
  const { data, isPending } = useQuery({
    queryKey: ["stats", "pulse"],
    queryFn: () => api.get<Pulse>("/stats/pulse"),
    staleTime: minute,
    retry: false,
  });
  const [now, setNow] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  // Hold the link under the pointer or keyboard focus even if fresh events arrive.
  const [held, setHeld] = useState<Pulse["events"] | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(() => {
      tick();
      if (!held && !motion.matches && !document.hidden) setIndex(i => i + 1);
    }, 8000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [held]);

  if (isPending) return <div aria-hidden className="mt-4 h-14 rounded-[10px] border border-border bg-card/60 sm:h-11" />;
  if (!data || now === null) return null;
  return (
    <div
      onMouseEnter={() => setHeld(held ?? data.events)}
      onMouseLeave={e => { if (!e.currentTarget.matches(":focus-within")) setHeld(null); }}
      onFocus={() => setHeld(held ?? data.events)}
      onBlur={e => { if (!e.currentTarget.matches(":hover") && !e.currentTarget.contains(e.relatedTarget)) setHeld(null); }}
    >
      <ActivityLine pulse={held ? { ...data, events: held } : data} now={now} index={index} />
    </div>
  );
}
