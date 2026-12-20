import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Learn Claude AI: Guides, Tutorials and Resources" },
  description:
    "Guides, tutorials, and resources to level up your AI development skills with Claude. From beginner to advanced.",
  alternates: { canonical: "/learn" },
  twitter: { card: "summary_large_image", title: "Learn Claude AI: Guides, Tutorials & Resources", images: [shareImage("/learn", "Learn Claude AI: Guides, Tutorials & Resources").url] },
  openGraph: {
    images: [shareImage("/learn", "Learn Claude AI: Guides, Tutorials & Resources")],
    title: "Learn Claude AI: Guides, Tutorials & Resources",
    description:
      "Guides, tutorials, and resources to level up your AI development skills with Claude.",
    url: "/learn",
  },
};

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
