import { deadlineInfo, events } from "../history";

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export const dynamic = "force-static";

export function GET() {
  const items = events.map(e => {
    const deadline = deadlineInfo(e);
    const summary = deadline ? e.note + (e.category === "Claimable reset" ? " Use by " : " Ends ") + deadline.text : e.note;
    return `<item>
    <title>${escape(e.category + " · " + e.name)}</title>
    <link>${escape(e.href)}</link><guid isPermaLink="false">${escape(e.href + (e.category === "Usage boost" ? "#boost" : ""))}</guid>
    <pubDate>${new Date(e.date).toUTCString()}</pubDate>
    <description>${escape(summary)}</description>
  </item>`;
  }).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel>
    <title>Claude resets and usage offers</title>
    <link>https://www.claudeai.directory/claude-reset-tracker</link>
    <description>Claimable resets and temporary usage boosts reviewed by Claude AI Directory.</description>
    ${items}</channel></rss>`, {headers: {"Content-Type":"application/rss+xml; charset=utf-8"}});
}
