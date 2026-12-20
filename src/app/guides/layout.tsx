import type { Metadata } from "next";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Guides: Step-by-Step Claude AI Tutorials",
  description:
    "In-depth, step-by-step guides for building with Claude AI. Learn prompt engineering, MCP integration, and advanced techniques.",
  alternates: { canonical: "/guides" },
  twitter: { card: "summary_large_image", title: "Guides: Step-by-Step Claude AI Tutorials", images: [shareImage("/guides", "Guides: Step-by-Step Claude AI Tutorials").url] },
  openGraph: {
    images: [shareImage("/guides", "Guides: Step-by-Step Claude AI Tutorials")],
    title: "Guides: Step-by-Step Claude AI Tutorials",
    description:
      "In-depth, step-by-step guides for building with Claude AI.",
    url: "/guides",
  },
};

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return directoryLayoutEnabled ? <DirectoryShell>{children}</DirectoryShell> : children;
}
