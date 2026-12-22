// Reviewed in UTC. Use the offer start for a dated help article and the post
// time for announcements. Only add a row when a primary source confirms it.
export const reviewed = "2026-12-21";
export type Category = "Claimable reset" | "Usage boost";
const holidaySource = "https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion";
const holidayStart = "2026-12-21T19:00:00Z"; // Start of the offer, not the publication timestamp.
const holidayPlans = "Pro, Max, Ultra, Team and seat-based Enterprise";
const holidayExclusions = "Excludes Free, usage-based Enterprise and HIPAA-enabled Enterprise, plus Enterprise plans for government agencies, public schools and public universities.";
export type Offer = { key: string; ends: string; audience: string; details: string; exclusions?: string };
export type Announcement = { offer?: Offer; date: string; category: Category; name: string; note: string; href: string };

function post(date: string, category: Category, name: string, note: string, id: string, account = "ClaudeDevs"): Announcement {
  return { date: date + ":00Z", category, name, note, href: `https://x.com/${account}/status/${id}` };
}

export const boost: Announcement & { offer: Offer } = {
  date: holidayStart, category: "Usage boost", name: "2× holiday usage", href: holidaySource,
  note: "New usage counts at half rate toward session and weekly limits, including in Claude Code.",
  offer: {
    key: "holiday-boost-2026", ends: "2027-01-04T00:00:00Z", // Jan 3 at 4 PM Pacific
    audience: holidayPlans, exclusions: holidayExclusions,
    details: "Your account or organization must predate Dec 21, 2026 at 10 AM PT. You can subscribe or join later while enrollment stays open.",
  },
};

export const events: Announcement[] = [
  boost,
  {
    date: holidayStart, category: "Claimable reset", name: "One free reset",
    offer: {
      key: "holiday-reset-2026", ends: "2026-12-25T08:00:00Z",
      audience: holidayPlans, exclusions: holidayExclusions,
      details: "Eligible plans and seats had to start before Dec 21 at 10 AM Pacific. Use it once in Settings → Usage to restore session and weekly limits, including Fable. Your regular reset times stay the same. Downgrading forfeits the reset.",
    },
    note: "One holiday reset for session and weekly limits, including Fable.",
    href: holidaySource,
  },
  post("2026-11-10T21:59", "Claimable reset", "Full usage reset", "Pro, Max, Ultra and Team users could redeem a full reset before Dec 10 at 2 PM Pacific.", "2120275296637321476"),
  {
    date: "2026-11-09T19:21:00Z", category: "Claimable reset", name: "Fable 5.2 resets",
    offer: {
      key: "fable-52-2026", ends: "2027-03-09T08:00:00Z",
      audience: "Max, Ultra and premium seats on Team or legacy seat-based Enterprise",
      details: "Each reset restores weekly Fable usage and your five-hour window, if applicable. Under six paid months earns one reset, six to twelve earns two and longer earns three. Billing and seat membership had to start before Nov 9, 2026 at 10 AM Pacific. HIPAA-ready Enterprise is excluded. The Pro and standard Team offer ended Nov 16.",
    },
    note: "Weekly Fable usage and the full five-hour window where applicable. Eligibility, quantity and expiry vary by plan.",
    href: "https://support.claude.com/en/articles/17506494-claude-fable-5-2-launch-offers",
  },
  post("2026-09-22T16:44", "Claimable reset", "Opus 5.5 launch", "Pro, Max and Team users received a reset to use when needed.", "2102438800836489554"),
  post("2026-08-29T16:47", "Usage boost", "Final summer extension", "The temporary 50% weekly boost continued until the September 14 plan change.", "2093742321473065266"),
  post("2026-08-18T19:35", "Usage boost", "August extension", "The temporary 50% weekly increase continued through Aug 31.", "2089798442306711646"),
  post("2026-07-18T16:04", "Usage boost", "Summer extension", "Claude Code’s higher weekly allowance continued through Aug 19 for eligible paid accounts.", "2078511173759324328"),
  post("2026-05-13T19:07", "Usage boost", "50% more weekly usage", "Claude Code weekly limits rose 50% through July 13 for Pro, Max, Team and seat-based Enterprise.", "2054639777685934564"),
];

// Archive leads from claude-resets.com, checked against original announcements.
// Count each campaign once, even if multiple resets were offered. Keep UTC
// calendar dates for comparison with help articles that provide no time.
function banked(date: string, name: string, note: string, id: string): Announcement {
  return { date, name, note, category: "Claimable reset", href: "https://x.com/thsottiaux/status/" + id };
}
export const codex: Announcement[] = [
  { date: "2026-11-24", category: "Claimable reset", name: "ChatGPT Business reset",
    note: "Eligible Business accounts had seven days from receipt to redeem the banked reset.",
    href: "https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan" },
  banked("2026-11-12", "November banked reset", "The Codex team announced that a banked reset was rolling out alongside updates to dots.", "2120999993079451919"),
  banked("2026-10-31", "Two banked resets", "Two grants were announced for consecutive days. This counts as one announcement.", "2116405414921384099"),
  banked("2026-09-05", "Astra rollout bonus", "Plus, Pro and Business users were offered a banked reset as Astra rolled out.", "2096035437299237298"),
  banked("2026-09-03", "Astra early access wait", "Paid ChatGPT users awaiting Astra were offered one banked reset for each day without access.", "2095651088502591861"),
  banked("2026-08-21", "20 million user milestone", "Codex and ChatGPT Work users were offered a banked reset to mark the milestone.", "2090766694897619318"),
  banked("2026-07-13", "7 million user milestone", "The milestone grant let users restore weekly usage on the web or desktop.", "2076735790567338203"),
  banked("2026-06-18", "Extra reset to keep", "Users received a banked reset alongside an immediate refill. Only the banked offer is tracked here.", "2067399435009622521"),
  { date: "2026-06-11", category: "Claimable reset", name: "Codex reset banking launches",
    note: "Eligible Plus and Pro users received one free reset when banking launched. The launch terms gave users 30 days to redeem it.",
    href: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes" },
];

export const resets = events.filter(item => item.category === "Claimable reset");
export const boosts = events.filter(item => item.category === "Usage boost");
export const latest = resets[0];
export const displayDate = (date: string) => new Date(date).toLocaleDateString("en-US", {
  timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
});

// The exclusive boundary follows the last claimable minute for resets.
// Boosts end exactly at the stated time.
export function deadlineInfo(item: Announcement) {
  if (!item.offer) return null;
  const date = new Date(Date.parse(item.offer.ends) - (item.category === "Claimable reset" ? 60000 : 0));
  const text = date.toLocaleString("en-US", {
    timeZone: "America/Los_Angeles", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
  }) + " PT";
  return { iso: date.toISOString(), text };
}

export type ActiveOffer = Announcement & { offer: Offer };
export function activeOffers(now: number): ActiveOffer[] {
  return events.flatMap(item => item.offer && Date.parse(item.date) <= now && now < Date.parse(item.offer.ends)
    ? [{ ...item, offer: item.offer }] : []);
}

// Offer windows can overlap. The oldest announcement may expire last.
export function offerPanelState(now: number) {
  const offers = activeOffers(now);
  const lastExpired = offers.length ? undefined : events
    .filter((item): item is ActiveOffer => !!item.offer && Date.parse(item.offer.ends) <= now)
    .sort((a, b) => Date.parse(b.offer.ends) - Date.parse(a.offer.ends))[0];
  return { offers, lastExpired };
}

export function elapsed(since: string, now: number) {
  const minutes = Math.floor((now - Date.parse(since)) / 60000);
  if (minutes < 0) return "—";
  if (!minutes) return "<1 min";
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  return [days && days + "d", hours && hours + "h", !days && minutes % 60 + "m"].filter(Boolean).join(" ");
}

// Compare dates within a provider and promotion type.
export function previousGap(entry: Announcement) {
  const series = codex.includes(entry) ? codex
    : entry.category === "Usage boost" ? boosts : resets;
  const i = series.indexOf(entry);
  if (i < 0 || !series[i + 1]) return null;
  const previous = series[i + 1];
  return { previous, days: gapDays(previous.date, entry.date) };
}

export function offerId(item: Announcement) {
  return "promo-" + item.date + "-" + item.category;
}

export function localDeadline(item: ActiveOffer, timeZone?: string) {
  const deadline = deadlineInfo(item)!;
  return new Date(deadline.iso).toLocaleString("en-US", {
    timeZone, month: "short", day: "numeric", year: "numeric", hour: "numeric",
    minute: "2-digit", timeZoneName: "short",
  });
}

export function offerProgress(item: ActiveOffer, now: number) {
  const end = Date.parse(item.offer.ends);
  const start = Date.parse(item.date);
  const remaining = Math.max(0, end - now);
  const minutes = Math.floor(remaining / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  const label = days ? days + "d " + hours + "h" : hours ? hours + "h " + minutes % 60 + "m"
    : minutes ? minutes + "m" : remaining ? "<1m" : "0m";
  return { remaining, label, percent: Math.min(100, 100 * remaining / (end - start)) };
}

// Date-only source records have no time-of-day precision.
export function gapDays(earlier: string, later: string) {
  const dateOnly = earlier.length === 10 || later.length === 10;
  const stamp = (d: string) => Date.parse(dateOnly ? d.slice(0, 10) : d);
  return Math.round((stamp(later) - stamp(earlier)) / 8640000) / 10;
}

export function monthlyOffers(items: Announcement[], month: string) {
  return items.filter(item => item.date.slice(0, 7) === month.slice(0, 7));
}

// The open wait is excluded from completed intervals. Extensions are in boosts only.
export const resetStats = resets.length < 2 ? null : {
  average: Math.round((Date.parse(resets[0].date) - Date.parse(resets[resets.length - 1].date))
    / (resets.length - 1) / 8640000) / 10,
  longest: Math.max(...resets.slice(1).map((older, i) => gapDays(older.date, resets[i].date))),
};
