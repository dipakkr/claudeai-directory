"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { ArrowUpRight, Bell, BellRing, ChevronDown, Mail } from "lucide-react";
import { useSignIn } from "@/components/auth/SignInDialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useOfferPreference } from "@/hooks/use-offer-alerts";
import { activeOffers, deadlineInfo, localDeadline, offerId, offerProgress, type ActiveOffer } from "./history";
import { api, API_BASE } from "@/lib/api";
import styles from "./tracker.module.css";

const modal = "z-[100] max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl";

export function OfferAlerts() {
  const { isAuthenticated, isLoading, viewOnly } = useAuth();
  const { requireAuth } = useSignIn();
  const { enabled, save } = useOfferPreference();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  function toggle() {
    if (viewOnly || !isAuthenticated) return;
    if (!save(enabled ? null : activeOffers(Date.now()).map(offerId))) {
      setFailed(true);
      return;
    }
    setOpen(false);
  }

  return <Dialog open={open} onOpenChange={setOpen}>
    <button type="button" disabled={isLoading || viewOnly} className={styles.button} data-primary={!enabled || undefined}
      onClick={() => void requireAuth("get Claude offer alerts", () => {
        setFailed(false);
        setOpen(true);
      }, { afterOnboarding: true })}>
      {enabled ? <BellRing size={16}/> : <Bell size={16}/>}
      {enabled ? "Offer alerts on" : "Get offer alerts"}
    </button>
    <DialogContent className={modal}>
      <DialogTitle>Claude offer alerts</DialogTitle>
      <DialogDescription>See new usage boosts and free resets in your directory bell when you visit on this browser. You can turn alerts off here anytime.</DialogDescription>
      {failed && <p className="text-sm text-destructive" role="alert">Allow browser storage to save your preference.</p>}
      <button type="button" className={styles.button} data-primary onClick={toggle}>
        {enabled ? "Turn off alerts" : "Notify me about new offers"}
      </button>
    </DialogContent>
  </Dialog>;
}

const choices = [[1440, "1 day"], [60, "1 hour"], [15, "15 minutes"], [5, "5 minutes"]] as const;

type ReminderState = {
  enabled: boolean;
  status: "pending" | "sending" | "sent" | "failed" | null;
  send_at?: string;
};

function EmailForm({ item, now, minutes, setMinutes, signIn }: {
  item: ActiveOffer; now: number; minutes: number; setMinutes: (value: number) => void; signIn: () => void;
}) {
  const { user, isLoading, viewOnly } = useAuth();
  const [state, setState] = useState<ReminderState>();
  const [busy, setBusy] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const endpoint = "/notifications/offer-reminders/" + item.offer.key;
  const end = Date.parse(deadlineInfo(item)!.iso);
  const options = choices.filter(([lead]) => end - now > lead * 60000);
  const lead = options.find(([v]) => v === minutes)?.[0] ?? options[0]?.[0];
  const format = (date: Date) => date.toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short",
  });

  useEffect(() => {
    if (!user || viewOnly || isLoading) return;
    // Local review must never schedule mail on a remote API.
    const local = ["localhost", "127.0.0.1", "[::1]"];
    if (local.includes(location.hostname) && !local.includes(new URL(API_BASE, location.href).hostname)) {
      setState({ enabled: false, status: null });
      return;
    }
    let mounted = true;
    api.get<ReminderState>(endpoint).then(data => {
      if (mounted) setState(data);
    }).catch(() => { if (mounted) setError(true); });
    return () => { mounted = false; };
  }, [endpoint, isLoading, user, viewOnly, refresh]);

  async function save(cancel: boolean) {
    if (!user || viewOnly || busy || !state) return;
    setBusy(true);
    setCancelled(false);
    try {
      if (cancel) {
        await api.del(endpoint);
        setState({ enabled: state.enabled, status: null });
        setCancelled(true);
      } else if (state.enabled && lead && end - lead * 60000 > Date.now()) {
        setState(await api.put<ReminderState>(endpoint, { minutes: lead }));
      } else setError(true);
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  if (viewOnly) return <p>Reminders are unavailable in read-only mode.</p>;
  if (error) return <><p role="alert">Couldn’t confirm your reminder.</p>
    <button className={styles.button} onClick={() => { setError(false); setState(undefined); setRefresh(v => v+1); }}>Check again</button></>;
  if (isLoading || (user && !state)) return <p role="status">Checking reminders…</p>;
  if (state?.status === "pending" && state.send_at) return <>
    <p role="status">Reminder scheduled for {format(new Date(state.send_at))}.</p>
    <button className={styles.button} disabled={busy} onClick={() => save(true)}>Cancel reminder</button>
  </>;
  if (state?.status) return <p role="status">{state.status === "sent" ? "Reminder sent." :
    state.status === "sending" ? "Your reminder is being processed." : "We couldn’t confirm delivery."}</p>;
  if (!lead) return <p>It’s too late to schedule an email for this offer.</p>;
  return <>
    {cancelled && <p role="status">Reminder cancelled.</p>}
    <label className="grid gap-1.5 text-sm">Email me
      <select className="rounded-lg border bg-background p-2.5" value={lead} onChange={e => setMinutes(Number(e.target.value))}>
        {options.map(([value, label]) => <option key={value} value={value}>{label} before expiry</option>)}
      </select>
    </label>
    <p className="text-sm text-muted-foreground">One email on {format(new Date(end - lead * 60000))} to {user?.email || "your account email"}.</p>
    {!user ? <button className={styles.button} data-primary onClick={signIn}>Sign in to schedule</button>
      : !state?.enabled ? <p role="status">Email reminders are unavailable for this account or server.</p>
      : <button className={styles.button} data-primary disabled={busy} onClick={() => save(false)}>
          {busy ? "Scheduling…" : "Schedule email"}
        </button>}
  </>;
}

function Reminder({ item, now }: { item: ActiveOffer; now: number }) {
  const reset = item.category === "Claimable reset";
  const { user } = useAuth();
  const { requireAuth } = useSignIn();
  const [open, setOpen] = useState(false);
  const [minutes, setMinutes] = useState(1440);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger className={reset ? styles.remind : styles.emailReminder}
      aria-label={reset ? "Set reminder for " + item.name : undefined} title="Remind me by email">
      {reset ? <Mail size={17} aria-hidden="true"/> : "Set reminder by email"}
    </DialogTrigger>
    <DialogContent className={modal}>
      <DialogTitle>Email reminder</DialogTitle>
      <DialogDescription>{item.name} · Ends {localDeadline(item)}</DialogDescription>
      {open && <EmailForm key={user?.id ?? "guest"} item={item} now={now} minutes={minutes} setMinutes={setMinutes}
        signIn={() => {
          setOpen(false);
          void requireAuth("schedule an email reminder", () => setOpen(true), { afterOnboarding: true });
        }}/>}
    </DialogContent>
  </Dialog>;
}

export function OfferTiming({ item, now, children }: { item: ActiveOffer; now: number; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const termsId = useId();
  const { label } = offerProgress(item, now);
  const reset = item.category === "Claimable reset";
  const end = deadlineInfo(item)!;
  return <>
    <div className={styles.deadline}>
      <strong role="timer">{label} left</strong>
      <small>{reset ? "Use by" : "Ends"} <time dateTime={end.iso}>{localDeadline(item)}</time></small>
    </div>
    <div className={styles.offerActions}>
      <button type="button" className={styles.disclosure} aria-expanded={expanded}
        aria-controls={termsId} onClick={() => setExpanded(value => !value)}>
        {reset ? "How to claim" : "Who qualifies?"}<ChevronDown size={14} aria-hidden="true"/>
      </button>
      {reset && <Reminder item={item} now={now}/>}
      <a className={styles.usageLink} href="https://claude.ai/settings/usage"
        target="_blank" rel="noopener noreferrer">{reset ? "Claim in Claude" : "Check usage"}<ArrowUpRight size={13} aria-hidden="true"/></a>
    </div>
    <div className={styles.conditions} id={termsId} hidden={!expanded}>
      {children}
      {!reset && <Reminder item={item} now={now}/>}
    </div>
  </>;
}
