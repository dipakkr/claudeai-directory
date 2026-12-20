import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "AI Prompts: Copy-Ready AI Prompt Library",
  description:
    "Curated, copy-ready prompts for Claude AI. Find prompts for coding, writing, analysis, business, and creative tasks.",
  alternates: { canonical: "/prompts" },
  twitter: { card: "summary_large_image", title: "AI Prompts: Copy-Ready AI Prompt Library", images: [shareImage("/prompts", "AI Prompts: Copy-Ready AI Prompt Library").url] },
  openGraph: {
    images: [shareImage("/prompts", "AI Prompts: Copy-Ready AI Prompt Library")],
    title: "AI Prompts: Copy-Ready AI Prompt Library",
    description:
      "Curated, copy-ready prompts for Claude AI. Find prompts for coding, writing, analysis, business, and creative tasks.",
    url: "/prompts",
  },
};

export default function PromptsLayout({ children }: { children: React.ReactNode }) {
  return directoryLayoutEnabled ? <DirectoryShell>{children}</DirectoryShell> : children;
}
