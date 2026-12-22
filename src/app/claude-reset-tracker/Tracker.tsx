"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, CalendarPlus, Globe2, HardDrive, Pencil, Play, TimerIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { calendarEvent, countdown, duration, keyFor, localStamp, makeTimer, storedTimer, type Method, type Timer, type WindowKind } from "./time";
import styles from "./tracker.module.css";

const labels = { session: "5-hour session", weekly: "Weekly limit" };
const methods = { reset: "Reset time", remaining: "Time left", start: "First message", unix: "Claude Code" };

function Dial({ fraction }: { fraction: number | null }) {
  return <svg aria-hidden="true" className={styles.dial} viewBox="0 0 320 170" fill="none">
    <path stroke="currentColor" opacity=".17" d="M 32 160 A 128 128 0 0 1 288 160" />
    {Array.from({length: 61}, (_, i) => (
      <path key={i} d={i % 5 ? "M160 11v9" : "M160 8v16"} transform={`rotate(${i * 3 - 90} 160 160)`}
        stroke="currentColor" strokeLinecap="round" strokeWidth={i % 5 ? 1.5 : 2.5}
        opacity={fraction === null ? (i % 5 ? .48 : .95) : i / 60 <= fraction ? 1 : .18} />
    ))}
    {fraction !== null && <g transform={`rotate(${fraction * 180 - 90} 160 160)`}>
      <circle cx="160" cy="32" r="9" opacity=".2" fill="currentColor"/>
      <circle cx="160" cy="32" r="4" fill="currentColor"/>
    </g>}
  </svg>;
}

function Editor({ kind, timer, save }: { kind: WindowKind; timer: Timer | null; save: (timer: Timer | null) => void }) {
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<Method>("reset");
  const [error, setError] = useState("");
  const [initial, setInitial] = useState("");
  const session = kind === "session";
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = makeTimer(kind, method, new FormData(event.currentTarget), Date.now());
    if (typeof result === "string") return setError(result);
    const percent = String(new FormData(event.currentTarget).get("usage") ?? "").trim();
    if (percent) {
      const value = Number(percent);
      if (!Number.isFinite(value) || value < 0 || value > 100) return setError("Enter a percentage from 0 to 100.");
      result.usage = { percent: value, at: Date.now() };
    }
    save(result);
    setOpen(false);
  }
  return <Dialog open={open} onOpenChange={next => {
    if (next) {
      const now = Date.now();
      const target = timer && timer.end > now ? timer.end : null;
      setInitial(localStamp(new Date(target || now)).slice(0, target ? 16 : 10));
      setMethod("reset");
      setError("");
    }
    setOpen(next);
  }}>
    <DialogTrigger className={styles.button} aria-label={timer ? "Edit " + labels[kind] : undefined}>
      {timer ? <><Pencil size={14}/> Edit</> : session ? "Set time" : <><CalendarDays size={16}/> Set weekly reset</>}
    </DialogTrigger>
    <DialogContent className="z-[100] max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl">
      <DialogTitle>{labels[kind]}</DialogTitle>
      <DialogDescription>Use the {session ? "current session" : "weekly reset"} shown in Claude → Settings → Usage. Times use {Intl.DateTimeFormat().resolvedOptions().timeZone}.</DialogDescription>
      <form onSubmit={submit} className={styles.form}>
        <label>What do you know?
          <select value={method} onChange={e => { setMethod(e.target.value as Method); setError(""); }}>
            {Object.entries(methods).filter(([id]) => session || id !== "start").map(([id, text]) => <option key={id} value={id}>{text}</option>)}
          </select>
        </label>
        {method === "remaining" ? <div className={styles.fields}>
          {!session && <label>Days<input type="number" name="days" min="0" max="7" placeholder="0" inputMode="numeric"/></label>}
          <label>Hours<input type="number" name="hours" min="0" max={session ? 5 : 23} placeholder="0" inputMode="numeric"/></label>
          <label>Minutes<input type="number" name="minutes" min="0" max="59" placeholder="0" inputMode="numeric"/></label>
        </div> : method === "unix" ? <label>Claude Code resets_at (Unix seconds)
          <input type="text" name="unix" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="off" required/>
          <small>Only enter the 10 digits from rate_limits.{session ? "five_hour" : "seven_day"}.resets_at.</small>
        </label> : <div key={method} className={styles.fields}>
          <label>Date<input type="date" name="date" defaultValue={initial.slice(0,10)} required/></label>
          <label>{method === "start" ? "First message" : "Reset time"}<input type="time" name="time" defaultValue={method === "start" ? "" : initial.slice(11)} required/></label>
        </div>}
        <label>Usage so far (%) · optional
          <input type="number" name="usage" min="0" max="100" step="any" inputMode="decimal" placeholder="Enter the percentage Claude shows" />
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className={styles.formActions}>
          {timer && <button type="button" className={styles.clear} onClick={() => { save(null); setOpen(false); }}>Clear timer</button>}
          <button type="submit" className={styles.button} data-primary>Save timer</button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}

function downloadReminder(kind: WindowKind, end: number) {
  const now = Date.now();
  if (end <= now) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([calendarEvent(kind, end, now)], {type:"text/calendar;charset=utf-8"}));
  link.download = "claude-" + kind + "-reset.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
}

function TimerCard({ kind, timer, now, save }: {
  kind: WindowKind; timer: Timer | null; now: number; save: (value: Timer | null) => void;
}) {
  const session = kind === "session";
  const left = timer ? timer.end - now : 0;
  const running = left > 0;
  const Icon = session ? TimerIcon : CalendarDays;
  const text = running ? countdown(left) : timer ? "Time’s up" : session ? "5 hours" : "7 days";
  const subtitle = timer
    ? (running ? (timer.estimated ? "Estimated · " : "Resets ") : "Check Claude usage · ") + new Date(timer.end).toLocaleString(undefined, {
        weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
      })
    : session ? "Start with your first message." : "Use the reset time Claude shows you.";
  return <section className={styles.card} data-kind={kind} aria-label={labels[kind]}>
    <div className={styles.cardHeading}><h2><Icon size={18}/>{labels[kind]}</h2>
      <span role="status" data-running={running}>{running ? "Tracking" : timer ? "Ended" : "Not set"}</span>
    </div>
    <div className={styles.face}>
      <Dial fraction={timer ? Math.min(1, Math.max(0, left / duration[kind])) : null}/>
      <strong role={running ? "timer" : undefined} data-long={text.includes("d ")}>{text}</strong>
    </div>
    <p>{subtitle}</p>
    {running && timer?.usage && <div className={styles.usage}>
      <div><strong>{timer.usage.percent}% used</strong><span>Entered {new Date(timer.usage.at).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</span></div>
      <progress value={timer.usage.percent} max={100} aria-label={labels[kind] + " usage entered"}/>
    </div>}
    <div className={styles.actions}>
      {running && timer && <button className={styles.button} title="Download a calendar reminder (.ics)" onClick={() => downloadReminder(kind, timer.end)}>
        <CalendarPlus size={16}/> Add to calendar
      </button>}
      {!running && session && <button className={styles.button} data-primary onClick={() => save({ end: Date.now() + duration.session, estimated:true })}>
        <Play size={14} fill="currentColor"/> Start now
      </button>}
      <Editor kind={kind} timer={timer} save={save}/>
    </div>
  </section>;
}

export default function Tracker() {
  const [timers, setTimers] = useState<Record<WindowKind, Timer | null>>({ session: null, weekly: null });
  const [now, setNow] = useState(0);
  const [temporary, setTemporary] = useState(false);
  const running = (timers.session?.end ?? 0) > now || (timers.weekly?.end ?? 0) > now;

  useEffect(() => {
    function read(event?: StorageEvent) {
      if (event?.key && event.key !== keyFor("session") && event.key !== keyFor("weekly")) return;
      const time = Date.now();
      setNow(time);
      try {
        setTimers({
          session: storedTimer(localStorage.getItem(keyFor("session")), "session", time),
          weekly: storedTimer(localStorage.getItem(keyFor("weekly")), "weekly", time),
        });
      } catch { setTemporary(true); }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  useEffect(() => {
    if (!running) return;
    let interval: number | undefined;
    function refresh() {
      clearInterval(interval);
      const tick = () => setNow(Date.now());
      tick();
      if (!document.hidden) interval = window.setInterval(tick, 1000);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [running]);

  function save(kind: WindowKind, timer: Timer | null) {
    setNow(Date.now());
    setTimers(previous => ({ ...previous, [kind]: timer }));
    try {
      if (timer) localStorage.setItem(keyFor(kind), JSON.stringify(timer));
      else localStorage.removeItem(keyFor(kind));
    } catch { setTemporary(true); }
  }

  return <>
    <div className={styles.cards}>
      {(["session", "weekly"] as const).map(kind =>
        <TimerCard key={kind} kind={kind} now={now} timer={timers[kind]} save={timer => save(kind, timer)} />)}
    </div>
    <div className={styles.note}>
      <span><HardDrive size={15}/>{temporary ? "Storage unavailable. Changes last for this tab only." : "Saved in this browser. No connection to your Claude account."}</span>
      <span><Globe2 size={15}/>{now ? Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll("_", " ") : "Local time"}</span>
    </div>
  </>;
}
