"use client";
/* eslint-disable @next/next/no-img-element -- small previews use X's own allowlisted media CDN. */

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { postUrl, type ReleasePost } from "./release-posts";
import { afterPageLoadAndIdle } from "./defer-preview";
import type { PostPreview } from "./post-preview-types";

/** Fixed-size author/text/media preview. No X iframe, engagement footer or widget script. */
export default function XPostPreview({ post, releaseTitle }: { post: ReleasePost; releaseTitle: string }) {
  const root = useRef<HTMLElement>(null);
  const [preview, setPreview] = useState<PostPreview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window)) return;
    let cancelled = false;
    let cancelScheduled: (() => void) | undefined;
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(`/anthropic-claude-release-timelines/posts/${post.id}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Preview unavailable");
        const data: PostPreview = await response.json();
        if (!cancelled) setPreview(data);
      } catch { if (!cancelled) setFailed(true); }
    };
    const observer = new IntersectionObserver((entries) => {
      cancelScheduled?.();
      if (entries.some((entry) => entry.isIntersecting)) {
        cancelScheduled = afterPageLoadAndIdle(() => {
          if (cancelled || container.getClientRects().length === 0) return;
          observer.disconnect();
          void load();
        });
      }
    });
    observer.observe(container);
    return () => { cancelled = true; cancelScheduled?.(); observer.disconnect(); controller.abort(); };
  }, [post]);

  return (
    <aside ref={root} aria-label={`X post for ${releaseTitle}`} className="w-full min-w-0">
      <div className="relative flex h-[230px] flex-col overflow-hidden rounded-lg border border-border bg-card hover:border-[var(--cad-line-hover)]">
        <a href={postUrl(post)} target="_blank" rel="noopener noreferrer"
          aria-label={`${releaseTitle} on X by @${post.account}`}
          className="flex shrink-0 items-center gap-2.5 px-3 pt-3 after:absolute after:inset-0 hover:text-primary focus-visible:outline-offset-[-3px]">
          {preview?.avatar && <img src={preview.avatar} alt="" width={30} height={30} loading="lazy" decoding="async"
            onError={(event) => { event.currentTarget.hidden = true; }} className="h-[30px] w-[30px] shrink-0 rounded-full" />}
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 text-[13px] font-semibold">
              <span className="truncate">{preview?.name ?? `@${post.account}`}</span>
              {preview?.verified && <BadgeCheck size={14} className="shrink-0" aria-label="Verified account" />}
            </span>
            <span className="block truncate text-xs text-muted-foreground">{preview ? `@${post.account}` : "Original post on X"}</span>
          </span>
          <span aria-hidden="true" className="flex shrink-0 items-center gap-0.5 text-base leading-none">𝕏<ArrowUpRight size={14} /></span>
        </a>
        {preview ? <>
          <p className={`mx-3 my-2 shrink-0 whitespace-pre-line text-[13px] leading-[18px] ${preview.media ? "line-clamp-3" : "line-clamp-8"}`}>{preview.text}</p>
          {preview.media && <div className="mx-3 mb-3 mt-auto min-h-0 flex-1 overflow-hidden rounded-lg bg-background">
            {preview.media.type === "video" ? <video controls playsInline preload="none" poster={preview.media.image} aria-label={preview.media.alt} className="relative h-full w-full object-contain"><source src={preview.media.video} type="video/mp4" /></video> : <img src={preview.media.image} alt={preview.media.alt} loading="lazy" decoding="async" className="h-full w-full object-contain" />}
          </div>}
        </> : <div className="flex flex-1 flex-col justify-center gap-2 px-3">
          <p className="text-[13px] font-medium leading-5">{releaseTitle}</p>
          <p role="status" className="text-xs leading-5 text-muted-foreground">{failed ? "Preview unavailable. Read the original on X ↗" : "Read the original on X ↗"}</p>
        </div>}
      </div>
    </aside>
  );
}
