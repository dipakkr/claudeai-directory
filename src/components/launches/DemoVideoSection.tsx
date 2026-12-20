import type { ReactNode } from "react";
import type { ShowcaseProject } from "@/types";

function webUrl(value?: string | null) {
  if (!value) return null;
  const source = value.trim();
  const bareYouTube = /^(?:(?:www\.|m\.)?youtube\.com|youtu\.be)\//i.test(source);
  try {
    const url = new URL(bareYouTube ? `https://${source}` : source);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function youtubeId(url: URL) {
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const [, kind, pathId] = url.pathname.split("/");
  let id: string | null = null;
  if (host === "youtu.be") id = kind;
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (kind === "watch") id = url.searchParams.get("v");
    else if (["embed", "shorts", "live"].includes(kind)) id = pathId;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export function launchDemoSlides(project: ShowcaseProject): ReactNode[] {
  const slides: ReactNode[] = [];
  const upload = webUrl(project.video_url);
  if (upload) {
    slides.push(<video key="upload" src={upload.href} controls playsInline preload="metadata"
      poster={project.gallery_images?.[0]} aria-label={`${project.title} demo video`} />);
  }
  const url = webUrl(project.demo_video_url);
  if (url && url.href !== upload?.href) {
    const id = youtubeId(url);
    slides.push(id
      ? <iframe key="demo" src={`https://www.youtube.com/embed/${id}`} title={`${project.title} demo video`}
          loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      : <a key="demo" href={url.href} target="_blank" rel="nofollow ugc noopener noreferrer">Watch the demo ↗</a>);
  }
  return slides;
}
