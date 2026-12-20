// Keep the selected example shareable without navigating or resetting scroll.
export function updateExample(id: string | null) {
  const url = new URL(window.location.href);
  if (url.searchParams.get("example") === id) return;
  if (id === null) url.searchParams.delete("example");
  else url.searchParams.set("example", id);
  window.history.replaceState(null, "", url);
}
