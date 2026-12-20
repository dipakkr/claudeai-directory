import "server-only";

import { cache } from "react";
import { fetchApi } from "@/lib/api-server";
import { artifactFormats, type ArtifactExample, type ArtifactFormat } from "./artifacts";
import { allArtifactExamples } from "./reviewed-artifacts";

type PublishedArtifact = {
  id: string;
  title: string;
  description: string;
  format: ArtifactFormat;
  artifact_url: string;
  thread_url?: string;
  video_url?: string;
  image_url?: string;
  author_username?: string;
  prompt?: string;
};

function asExample(item: PublishedArtifact): ArtifactExample {
  return {
    slug: item.id,
    title: item.title,
    description: item.description,
    format: item.format,
    image: item.image_url,
    preview: { href: item.artifact_url, label: "Open artifact" },
    community: { author: item.author_username, thread: item.thread_url, video: item.video_url },
    tools: ["Claude"],
    recipe: item.prompt ?? "",
  };
}

// A temporarily unavailable submission service must leave the bundled library usable.
export const communityArtifacts = cache(async () => {
  const items = new Map<string, ArtifactExample>();
  const limit = 100;
  for (let skip = 0; ; skip += limit) {
    const page = await fetchApi<PublishedArtifact[]>(`/artifacts?limit=${limit}&skip=${skip}`, { revalidate: 60, timeoutMs: 1200 });
    if (!page?.length) break;
    const previous = items.size;
    for (const item of page) {
      if (artifactFormats.some(({ id }) => id === item.format)) items.set(item.id, asExample(item));
    }
    if (page.length < limit || previous === items.size) break;
  }
  return Array.from(items.values());
});

export const findArtifact = cache(async (slug: string) => {
  if (!slug.startsWith("community-")) return allArtifactExamples.find((example) => example.slug === slug);
  const item = await fetchApi<PublishedArtifact>(`/artifacts/${encodeURIComponent(slug)}`, { revalidate: 60, throwOnError: true });
  return item && asExample(item);
});
