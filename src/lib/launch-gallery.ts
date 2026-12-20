import { isHttpsUrl } from "./install";
import mirrors from "@/data/launch-image-mirrors.json";

// Pairs verified by content hash. Never fetch maker-supplied URLs on the server.
const originalByMirror = new Map(Object.entries(mirrors));

function screenshotUrl(value?: string | null) {
  if (typeof value !== "string" || !isHttpsUrl(value)) return null;
  const url = new URL(value);
  url.hash = "";
  return url.href;
}

/** Preserve cover order and group alternate URLs of the same screenshot for failover. */
export function launchScreenshots(images?: string[] | null, logo?: string | null) {
  if (!Array.isArray(images)) return [];
  const slides = new Map<string, string[]>();
  const logoUrl = screenshotUrl(logo);
  for (const value of images) {
    const url = screenshotUrl(value);
    if (!url || url === logoUrl) continue;
    const key = originalByMirror.get(url) ?? url;
    const sources = slides.get(key);
    if (!sources) slides.set(key, [url]);
    else if (!sources.includes(url)) sources.push(url);
  }
  return [...slides.values()];
}
