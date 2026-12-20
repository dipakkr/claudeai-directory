"use client";

// Product analytics: OpenPanel (+ gtag), and the install events our backend
// ranks on. The full event list and why each exists: docs/ANALYTICS_EVENTS.md.
// A copied command is install intent, never a confirmed install.

export type InstallEvent =
  | "thread_impression"
  | "resource_viewed"
  | "search_performed"
  | "install_clicked"
  | "install_command_copied"
  | "marketplace_command_copied"
  | "mcp_command_copied"
  | "source_clicked"
  | "resource_submitted";

// Kept deliberately short: these dashboards may be shared publicly, so only
// events that answer a real business question, and no names or emails.
export type ProductEvent =
  | "skill_offer_viewed"
  | "skill_offer_sign_in_clicked"
  | "skill_offer_explored"
  | "skill_offer_dismissed"
  | "skill_action"
  | "skill_download_intent"
  | "skill_purchase_intent"
  | "skill_setup_opened"
  | "skill_setup_copied"
  | "home_skill_opened"
  | "ad_clicked" // a sponsor card in the sidebar
  | "ad_slot_clicked" // an open slot, "Advertise", or the sponsored launch banner
  | "website_clicked" // "Visit website" on a launch page
  | "launch_upvoted"
  | "launch_upvote_gated"
  | "launch_url_entered"
  | "launch_ai_draft_clicked" // "Write with AI" on the launch submit or edit form
  | "launch_submitted" // Draft saved. Queueing requires a separate confirmation.
  | "launch_badge_verified"
  | "launch_entry_reviewed"
  | "launch_entry_checkout_requested"
  | "launch_entry_checkout_redirect"
  | "launch_entry_checkout_error"
  | "user_profile_clicked" // any link to a member profile
  | "community_posted" // a new discussion or a reply
  | "sign_in_prompted" // the sign-in modal opened, with the reason
  | "release_resource_clicked"
  | "signup_completed"
  | "signed_in";

export type AnalyticsEvent = InstallEvent | ProductEvent;

export type PropValue = string | number | boolean | null | undefined;

export interface EventProps {
  resource_type?: "skill" | "mcp" | "agent" | "plugin" | "launch" | "thread";
  resource_id?: string;
  query?: string;
  [key: string]: PropValue;
}

// Events the backend stores for rankings (see docs/INSTALL_API_CONTRACT.md).
const BACKEND_EVENTS = new Set<AnalyticsEvent>([
  "resource_viewed",
  "thread_impression",
  "search_performed",
  "install_clicked",
  "install_command_copied",
  "marketplace_command_copied",
  "mcp_command_copied",
  "source_clicked",
]);

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const ANON_KEY = "cad_anon_id";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function anonId(): string | undefined {
  try {
    let id = localStorage.getItem(ANON_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ANON_KEY, id);
    }
    return id;
  } catch {
    return undefined;
  }
}

export function track(event: AnalyticsEvent, props: EventProps = {}) {
  if (typeof window === "undefined") return;
  const payload: EventProps = { ...props };
  if (typeof props.query === "string") payload.query = props.query.slice(0, 200);
  try {
    window.op?.("track", event, payload);
    window.gtag?.("event", event, payload);
  } catch {
    /* analytics must never break the page */
  }
  if (process.env.NODE_ENV === "development" || !BACKEND_EVENTS.has(event)) return;
  try {
    void fetch(`${API_BASE}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, ...payload, anon_id: anonId() }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

/** Ties later events to a signed-in member by an opaque id only (no name, username or email). */
export function identifyUser(user: { id: string }) {
  try {
    window.op?.("identify", { profileId: user.id });
  } catch {
    /* ignore */
  }
}

export function clearUser() {
  try {
    window.op?.("clear");
  } catch {
    /* ignore */
  }
}

type SkillAction = "zip_download_started" | "like_added" | "like_removed" | "bookmark_added" | "bookmark_removed";
export type ZipSurface = "skill_detail" | "install_dialog" | "library";

/** Public skill IDs only. Never forward a response, account, URL, or clipboard contents. */
export function trackSkillAction(id: string, action: SkillAction, surface: ZipSurface | "directory") {
  if (!/^[a-z0-9][a-z0-9._-]{0,159}$/i.test(id)) return;
  track("skill_action", { resource_type: "skill", resource_id: id, action, surface });
}
