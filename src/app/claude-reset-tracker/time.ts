export type WindowKind = "session" | "weekly";
export type Method = "start" | "reset" | "remaining" | "unix";
export type Usage = { percent: number; at: number };
export type Timer = { end: number; estimated: boolean; usage?: Usage };
export const HOUR = 3600000;
export const duration = { session: 5 * HOUR, weekly: 168 * HOUR };
export const keyFor = (kind: WindowKind) => "cad:reset:v1:" + kind;

const pad = (value: number) => String(value).padStart(2, "0");

export function localStamp(date: Date) {
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-")
    + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

export function countdown(ms: number) {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  const days = Math.floor(s / 86400);
  return (days ? days + "d " : "") + [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(pad).join(":");
}

// Allow an extra hour for a weekly reset that crosses the end of daylight saving.
function validEnd(end: number, kind: WindowKind, now: number) {
  return Number.isSafeInteger(end) && end > 0 && end <= now + duration[kind] + (kind === "weekly" ? HOUR : 0);
}

export function storedTimer(raw: string | null, kind: WindowKind, now: number): Timer | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!validEnd(data.end, kind, now) || typeof data.estimated !== "boolean") return null;
    const timer: Timer = { end: data.end, estimated: data.estimated };
    const u = data.usage;
    if (u && Number.isFinite(u.percent) && u.percent >= 0 && u.percent <= 100 &&
        Number.isSafeInteger(u.at) && u.at > 0 && u.at <= now && u.at < timer.end) {
      timer.usage = { percent: u.percent, at: u.at };
    }
    return timer;
  } catch { return null; }
}

export function makeTimer(kind: WindowKind, method: Method, fields: FormData, now: number): Timer | string {
  let end: number;
  if (method === "remaining") {
    const [days, hours, minutes] = ["days", "hours", "minutes"].map(k => Number(fields.get(k)));
    if (![days,hours,minutes].every(n => Number.isInteger(n) && n >= 0) || hours > 23 || minutes > 59)
      return "Use whole days, hours and minutes.";
    end = now + ((days * 24 + hours) * 60 + minutes) * 60000;
  } else if (method === "unix") {
    const value = String(fields.get("unix")).trim();
    if (!/^\d{10}$/.test(value)) return "Enter the 10-digit resets_at value in seconds.";
    end = Number(value) * 1000;
  } else {
    const input = fields.get("date") + "T" + fields.get("time");
    const date = new Date(input);
    if (!Number.isFinite(date.getTime()) || localStamp(date) !== input) return "Choose a valid local date and time.";
    end = date.getTime();
    if (method === "start") {
      if (kind !== "session" || end > now || end + duration.session <= now)
        return "Choose a first message within the past five hours.";
      end += duration.session;
    }
  }
  if (end <= now) return "Choose a future reset or enter the time remaining.";
  if (!validEnd(end, kind, now)) return kind === "weekly"
    ? "Choose your next reset within a week." : "Choose a reset within the next five hours.";
  return { end, estimated: method === "start" || method === "remaining" };
}

export function calendarEvent(kind: WindowKind, end: number, now: number) {
  const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const label = kind === "weekly" ? "weekly" : "session";
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Claude AI Directory//Reset Tracker//EN",
    "BEGIN:VEVENT", "UID:claude-" + kind + "-" + end + "@claudeai.directory",
    "DTSTAMP:" + stamp(now), "DTSTART:" + stamp(end), "DURATION:PT5M",
    "SUMMARY:Check Claude " + label + " reset", "URL:https://claude.ai/settings/usage",
    "TRANSP:TRANSPARENT", "BEGIN:VALARM", "TRIGGER:PT0S", "ACTION:DISPLAY",
    "DESCRIPTION:Check Claude usage", "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}
