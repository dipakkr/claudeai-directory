// Both the server archive and the filtered rows are ordered newest first.
export type ReleaseDays = Record<string, { first: string; count: number }>;

export function recordDay(days: ReleaseDays, date: string, id: string) {
  const day = days[date] ??= { first: id, count: 0 };
  day.count++;
}

export function calendarMonth(days: ReleaseDays, selected: string) {
  const months = [...new Set(Object.keys(days).map(date => date.slice(0, 7)))].sort().reverse();
  if (!months.length) return null;
  const index = Math.max(0, months.indexOf(selected));
  const month = months[index];
  const first = new Date(month + "-01T00:00:00Z");
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const dates = Array.from({ length }, (_, i) => {
    const date = month + "-" + String(i + 1).padStart(2, "0");
    return { date, number: i + 1, release: days[date] };
  });
  return {
    previous: months[index + 1], next: months[index - 1],
    label: first.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
    offset: (first.getUTCDay() + 6) % 7, dates,
    count: dates.reduce((n, { release }) => n + (release?.count ?? 0), 0),
  };
}
