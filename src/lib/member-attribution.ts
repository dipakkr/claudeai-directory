import { API_BASE } from "./api";

export type AuthOrigin = { trigger: string; flow?: string };
const KEY = "cad:arrival:v1";
const roots = new Set(["", "anthropic-claude-release-timelines", "claude-code-commands", "llm-api-pricing",
  "claude-md-generator", "cheatsheet", "stats", "explore", "submit", "login", "members",
  "claude-for-seo", "claude-for-sales", "claude-for-marketing", "learn", "contact"]);
const listing = /^\/(skills|mcp|plugins|launches|connectors|prompts|guides|blog|feed|jobs|agents|web-design)(\/[a-z0-9][a-z0-9-]{0,89})?$/;

export function publicPage(path: string) {
  const clean = path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  return clean.startsWith("/") && (roots.has(clean.slice(1)) || listing.test(clean)) ? clean : undefined;
}

function enabled() {
  return typeof window !== "undefined" && navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
}

function arrivalSource() {
  const utm = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  const host = document.referrer ? new URL(document.referrer).hostname : "";
  if (!utm && host === location.hostname) return "Internal";
  const source = utm || host;
  if (!source) return "Direct / unknown";
  if (/^(newsletter|digest)$/.test(source)) return "Newsletter";
  if (/^(x|twitter|t\.co|(?:www\.)?(?:twitter|x)\.com)$/.test(source)) return "X";
  if (/^(?:www\.)?google(?:\.(?:com|co))?(?:\.[a-z]{2})?$/.test(source)) return "Google";
  for (const name of ["Bing", "Reddit", "LinkedIn", "GitHub", "Claude", "ChatGPT"]) {
    const label = name.toLowerCase();
    const domain = label + (name === "Claude" ? ".ai" : ".com");
    if (source === label || source === domain || source.endsWith("." + domain)) return name;
  }
  return "Other referral";
}

let arrival: { landing?: string; source: string; started: number } | undefined;

// Per-tab landing context only. Never send query strings, fragments or referrer URLs.
export function attribution(origin?: AuthOrigin) {
  try {
    if (!enabled()) return;
    const page = publicPage(location.pathname);
    if (!arrival) {
      const source = arrivalSource();
      if (source === "Internal" || !document.referrer && !new URLSearchParams(location.search).has("utm_source")) {
        try {
          const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
          if (saved && Date.now() - saved.started < 30 * 60_000 && typeof saved.source === "string") {
            arrival = { started: saved.started, landing: saved.landing && publicPage(saved.landing), source: saved.source };
          }
        } catch { /* Per-page memory is enough when storage is unavailable. */ }
      }
      arrival ??= { source, landing: page, started: Date.now() };
      try { sessionStorage.setItem(KEY, JSON.stringify(arrival)); } catch { /* optional */ }
    }
    return { page, source: arrival.source, landing: arrival.landing, ...origin };
  } catch { return; }
}

export function dialogOrigin(reason: string, flow?: string): AuthOrigin {
  if (flow) return { trigger: "skill_offer", flow };
  const trigger = reason.startsWith("download") ? "download" : reason.startsWith("upvote") ? "vote"
    : reason.startsWith("save") ? "bookmark" : reason.includes("artifact") ? "artifact"
    : reason.includes("launch") ? "launch" : "dialog";
  return { trigger };
}

export function offerEvent(event: "view" | "claim", flow?: string) {
  try {
    if (!enabled()) return;
    const id = event === "view" ? crypto.randomUUID().replaceAll("-", "") : flow;
    if (!id) return;
    if (process.env.NODE_ENV !== "development" || /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(API_BASE)) {
      void fetch(`${API_BASE}/events/skill-offer`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flow: id, event }), keepalive: true, referrerPolicy: "no-referrer",
      }).catch(() => {});
    }
    return id;
  } catch { return; }
}
