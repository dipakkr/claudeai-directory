import { NextResponse } from "next/server";
import { getTweet } from "react-tweet/api";
import { RELEASE_POSTS } from "../../release-posts";
import type { PostPreview } from "../../post-preview-types";

const POSTS = Object.values(RELEASE_POSTS);
const headers = { "X-Robots-Tag": "noindex" };

function mediaUrl(value: string | undefined): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && ["pbs.twimg.com", "video.twimg.com"].includes(url.hostname)) return url.href;
  } catch { /* Ignore malformed upstream media URLs. */ }
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = POSTS.find((p) => p?.id === id);
  if (!post) return NextResponse.json({ error: "Post not linked" }, { status: 404, headers });
  try {
    const options = { signal: AbortSignal.timeout(8000), next: { revalidate: 3600 } };
    const tweet = await getTweet(id, options);
    if (!tweet || tweet.id_str !== id || tweet.user.screen_name.toLowerCase() !== post.account.toLowerCase()) {
      return NextResponse.json({ error: "Post unavailable" }, { status: 404, headers });
    }
    const end = Math.min(tweet.display_text_range[1], tweet.entities?.media?.[0]?.indices[0] ?? Infinity);
    let text = Array.from(tweet.text).slice(tweet.display_text_range[0], end).join("");
    for (const entity of tweet.entities?.urls ?? []) text = text.replaceAll(entity.url, entity.display_url);
    text = text.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
    const media = tweet.mediaDetails?.[0];
    const image = mediaUrl(media?.media_url_https);
    const video = media && media.type !== "photo"
      ? mediaUrl(media.video_info.variants.filter((v) => v.content_type === "video/mp4").sort((a, b) => (a.bitrate ?? 0) - (b.bitrate ?? 0))[0]?.url)
      : undefined;
    const data: PostPreview = {
      id, name: tweet.user.name, account: tweet.user.screen_name,
      avatar: mediaUrl(tweet.user.profile_image_url_https), verified: tweet.user.verified || tweet.user.is_blue_verified || Boolean(tweet.user.verified_type), text,
      ...(media && image ? { media: { type: video ? "video" : "photo", image, ...(video ? { video } : {}), alt: media.type === "photo" ? media.ext_alt_text || "Announcement image" : "Announcement video" } as PostPreview["media"] } : {}),
    };
    return NextResponse.json(data, { headers: { ...headers, "Cache-Control": "public, max-age=300, s-maxage=3600" } });
  } catch {
    return NextResponse.json({ error: "Preview unavailable" }, { status: 503, headers: { ...headers, "Cache-Control": "no-store" } });
  }
}
