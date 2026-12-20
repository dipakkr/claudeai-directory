import type { Metadata } from "next";
import { shareImage, pageTitle } from "@/lib/seo";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";

export function exploreMetadata(path: string, title: string, description: string): Metadata {
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", images: [shareImage(path, title)] },
    twitter: { title, description, card: "summary_large_image", images: [shareImage(path, title).url] },
  };
}
