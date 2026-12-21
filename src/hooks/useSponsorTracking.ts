"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const sections = new Set(["skills", "mcp", "agents", "plugins", "launches", "explore", "blog", "guides", "connectors", "prompts", "feed", "learn", "jobs", "stats", "anthropic-claude-release-timelines"]);

type SponsorView = { pathname: string; id: string; seen: Set<string> };

// Keep the same identity when the floating card unmounts and reappears.
export function useSponsorView(shared?: SponsorView) {
  const pathname = usePathname();
  return useMemo(() => shared ?? { pathname, id: crypto.randomUUID(), seen: new Set<string>() }, [pathname, shared]);
}

/** Private first-party measurement. Do not send sponsor delivery to public analytics. */
export function useSponsorTracking(
  campaignId: string, position: number, surface: "desktop" | "mobile" | (() => "desktop" | "mobile"),
  shared?: SponsorView, placement?: "wall" | "floating",
) {
  const view = useSponsorView(shared);
  const slot = placement === "wall" && view.pathname !== "/" ? undefined : placement;
  const ref = useRef<HTMLAnchorElement>(null);
  const send = useCallback((event: "impressions" | "clicks") => {
    if (process.env.NODE_ENV === "development") return;
    const device = typeof surface === "function" ? surface() : surface;
    // A resize is not a new delivery. Keep clicks shared across both homepage placements.
    const scope = slot ? (event === "impressions" ? slot : "sponsor") : device;
    const key = `${campaignId}:${position}:${scope}:${event}`;
    if (view.seen.has(key)) return;
    view.seen.add(key);
    const section = view.pathname.split("/")[1];
    const page = section === "anthropic-claude-release-timelines" ? "timeline" : section;
    const payload = { event, campaign_id: campaignId, position, surface: device, placement: slot, view_id: view.id,
      page: view.pathname === "/" ? "home" : sections.has(section) ? page : "other" };
    try {
      void fetch(`${API_BASE}/sponsors/events`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload), keepalive: true,
      }).catch(() => {});
    } catch { /* Measurement must never interrupt navigation. */ }
  }, [campaignId, position, surface, view, slot]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (slot === "wall") {
      send("impressions");
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      clearTimeout(timer);
      if (visible && document.visibilityState === "visible") {
        if (slot === "floating") send("impressions");
        else timer = setTimeout(() => send("impressions"), 1000);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && (slot === "floating" ? entry.intersectionRatio > 0 : entry.intersectionRatio >= 0.5);
      update();
    }, { threshold: [0, 0.5] });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [send, slot]);

  return { ref, onClick: () => send("clicks"), onAuxClick: (event: { button: number }) => {
    if (event.button === 1) send("clicks");
  } };
}
