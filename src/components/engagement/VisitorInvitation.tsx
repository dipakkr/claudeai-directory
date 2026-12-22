"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Mail, X } from "lucide-react";
import { api } from "@/lib/api";
import { OPEN_ADVERTISE_EVENT } from "@/lib/advertise";
import { useAuth } from "@/lib/auth";
import directory from "@/components/directory/directory-shell.module.css";
import styles from "./visitor-invitation.module.css";

type Mode = "newsletter" | "preferences" | "done" | null;
const trackerPages = new Set(["/", "/anthropic-claude-release-timelines", "/cheatsheet", "/claude-code-commands", "/llm-api-pricing"]);
const excluded = /^\/(dashboard|login|signup|setup-profile|submit|privacy|terms|advertise)(\/|$)|^\/launches\/.*(submit|edit|analytics)/;

export default function VisitorInvitation() {
  const pathname = usePathname();
  const { isAuthenticated, isLoading, viewOnly, viewExpired } = useAuth();
  const [tracker, setTracker] = useState<{ page: string; popup: ReactElement } | null>(null);
  if (tracker && tracker.page !== pathname) setTracker(null);
  const [mode, setMode] = useState<Mode>(null);
  const [expanded, setExpanded] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState("");
  const [goal, setGoal] = useState("");
  const [help, setHelp] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (excluded.test(pathname) || isLoading || viewOnly || viewExpired) return;
    const onAd = () => { setTracker(null); setMode(null); try { sessionStorage.setItem("cad_invitation_seen", "1"); } catch {} };
    window.addEventListener(OPEN_ADVERTISE_EVENT, onAd);
    let cancelled = false;
    let seconds = 0;
    // Share one invitation slot with the digest.
    const tick = () => {
      if (document.hidden || document.querySelector('[role="dialog"],[role="alertdialog"],dialog[open]') ||
          document.activeElement?.closest('[contenteditable=true]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;
      seconds++;
      try {
        if (sessionStorage.getItem("cad_invitation_seen")) { window.clearInterval(timer); return; }
        if (seconds === 8 && trackerPages.has(pathname) && document.activeElement === document.body) {
          // Keep offer history out of the initial bundle. Recheck eligibility after loading.
          void import("./TrackerInvite").then(({ trackerInvitation }) => {
            if (cancelled) return;
            const popup = trackerInvitation();
            if (popup) setTracker({ page: pathname, popup });
          }).catch(() => { /* Skip if the chunk or browser storage is unavailable. */ });
        }
        if (!isAuthenticated && !localStorage.getItem("cad_digest_subscribed") && Date.now() > Number(localStorage.getItem("cad_digest_invite_after") || 0) && seconds >= 45) {
          setMode("newsletter");
          localStorage.setItem("cad_digest_invite_after", String(Date.now() + 7 * 86400000));
        } else return;
        sessionStorage.setItem("cad_invitation_seen", "1");
        window.clearInterval(timer);
      } catch { window.clearInterval(timer); }
    };
    const timer = window.setInterval(tick, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener(OPEN_ADVERTISE_EVENT, onAd);
    };
  }, [pathname, isAuthenticated, isLoading, viewOnly, viewExpired]);

  useEffect(() => {
    // The timed invitation never moves focus. Only follow a visitor's own action.
    if (mode === "newsletter" && expanded) emailInput.current?.focus();
    if (mode === "preferences" || mode === "done") heading.current?.focus({ preventScroll: true });
  }, [mode, expanded]);

  function dismiss() {
    setMode(null);
    previousFocus.current?.focus({ preventScroll: true });
  }

  async function subscribe(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await api.post<{ profile_token: string | null }>("/newsletter/subscribe", { email, source: pathname.slice(0, 120) });
      try { localStorage.setItem("cad_digest_subscribed", "1"); } catch {}
      setToken(response.profile_token);
      setMode(current => current && (response.profile_token ? "preferences" : "done"));
    } catch { setError("Could not subscribe. Please try again."); } finally { setBusy(false); }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await api.post("/newsletter/preferences", { token, role, goal, request_help: help, message });
      setMode(current => current && "done");
    } catch { setError("Could not save your preferences. Please try again."); } finally { setBusy(false); }
  }
  if (tracker?.page === pathname && !viewOnly && !viewExpired && !isLoading) return tracker.popup;
  if (!mode || excluded.test(pathname)) return null;
  return (
    <section
      aria-label="Claude Directory invitation"
      className={`${directory.tokens} ${styles.invitation}`}
      data-compact={mode === "newsletter" && !expanded ? (pathname === "/members" ? "always" : "mobile") : undefined}
      onFocus={event => {
        const from = event.relatedTarget;
        if (from instanceof HTMLElement && !event.currentTarget.contains(from)) previousFocus.current = from;
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && event.target instanceof HTMLElement && event.target.tagName !== "SELECT") dismiss();
      }}
    >
      <button type="button" className={styles.dismiss} aria-label="Dismiss invitation" onClick={dismiss}>
        <X size={16} aria-hidden="true" />
      </button>
      <button type="button" className={styles.opener} aria-controls="digest-invitation" aria-expanded={expanded} onClick={() => setExpanded(true)}>
        <Mail size={16} aria-hidden="true" /> Weekly picks
      </button>
      <div className={styles.panel} id="digest-invitation">
        <div className={styles.eyebrow}><Mail size={15} aria-hidden="true" /> Weekly picks</div>
        {mode === "newsletter" && (
          <form onSubmit={subscribe}>
            <h2>Find your next Claude tool</h2>
            <p>Get new skills, MCP servers and workflows from Claude Directory in one weekly email.</p>
            <div className={styles.row}>
              <input ref={emailInput} aria-label="Email address" aria-describedby="digest-consent" type="email"
                autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              <button className={styles.submit} disabled={busy}>{busy ? "Subscribing…" : "Subscribe"}</button>
            </div>
            <p id="digest-consent" className={styles.consent}>
              By subscribing, you agree to receive the weekly digest. Unsubscribe anytime. <a href="/privacy">Privacy</a>
            </p>
          </form>
        )}
        {mode === "preferences" && (
          <form onSubmit={save}>
            <h2 ref={heading} tabIndex={-1}>You’re subscribed.</h2>
            <p>Tell us how you use Claude. This is optional.</p>
            <label>Your role
              <select value={role} onChange={e => setRole(e.target.value)}>
                <option value="">Choose a role</option>
                {["Developer", "Founder", "Marketer", "Consultant", "Student", "Other"].map(v => <option key={v}>{v}</option>)}
              </select>
            </label>
            <label>What are you trying to do?
              <select value={goal} onChange={e => setGoal(e.target.value)}>
                <option value="">Choose a goal</option>
                {["Build software", "Automate work", "Research", "Create content", "Publish a tool"].map(v => <option key={v}>{v}</option>)}
              </select>
            </label>
            <label className={styles.help}>
              <input type="checkbox" checked={help} onChange={e => setHelp(e.target.checked)} />
              I’d like someone from Claude Directory to email me about my setup question.
            </label>
            {help && <label>What do you need help with?
              <textarea required maxLength={1000} value={message} onChange={e => setMessage(e.target.value)} />
            </label>}
            <div className={styles.row}>
              <button className={styles.submit} disabled={busy}>{busy ? "Saving…" : "Save preferences"}</button>
              <button type="button" className={styles.secondary} onClick={dismiss}>Skip for now</button>
            </div>
          </form>
        )}
        {mode === "done" && <>
          <h2 ref={heading} tabIndex={-1}>Thanks for joining us.</h2>
          <p>{token ? "Your preferences are saved." : "You’re subscribed."} You can unsubscribe using the link in any digest.</p>
          <button className={styles.continue} onClick={dismiss}>Continue exploring <ArrowRight size={14} aria-hidden="true" /></button>
        </>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </div>
    </section>
  );
}
