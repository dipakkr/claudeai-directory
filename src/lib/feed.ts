import { plainText } from "@/lib/seo";
import type { Thread } from "@/types";

/** "/launches/{slug}" when the link points at one of our launch pages, else null. */
export function launchPath(href: string): string | null {
  try {
    const u = new URL(href);
    const m = u.pathname.match(/^\/launches\/([a-z0-9-]+)\/?$/i);
    return /^https?:$/.test(u.protocol) && m && /(^|\.)claudeai\.directory$|^localhost$/.test(u.hostname) && m[1].toLowerCase() !== "submit" ? `/launches/${m[1]}` : null;
  } catch {
    return null;
  }
}

/** Older shares may have only the launch tag and a directory link. */
export function isLaunchPost(post: Pick<Thread, "launch_id" | "tags" | "link_url">) {
  return Boolean(post.launch_id?.trim() || (post.tags?.includes("launch") && post.link_url && launchPath(post.link_url)));
}

/** A post's title, or its first words when it has none (quick feed posts). */
export function postTitle(t: Pick<Thread, "title" | "display_title"> & { body?: string }) {
  if (t.title) return t.title;
  if (t.display_title) return t.display_title;
  const words = plainText(t.body || "").split(/\s+/).filter(Boolean);
  if (!words.length) return "Post";
  return words.slice(0, 12).join(" ") + (words.length > 12 ? "..." : "");
}

/** Posts per feed page (server first page and client "Load more"). */
export const FEED_PAGE_SIZE = 20;

const wordCount = (text: string) => plainText(text).split(/\s+/).filter(Boolean).length;

/**
 * Short posts with no discussion are thin pages: keep them out of search (and
 * the sitemap) until they have substance, about 50 words, or a comment.
 */
export function isIndexable(t: Pick<Thread, "body" | "replies">) {
  return wordCount(t.body || "") >= 50 || (t.replies ?? 0) > 0;
}
