import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "AI Jobs: Engineering, Product and AI/ML Roles" },
  description:
    "Browse AI jobs across engineering, product, design, marketing, and AI/ML. Find roles at companies building with Claude and large language models.",
  alternates: { canonical: "/jobs" },
  twitter: { card: "summary_large_image", title: "AI Jobs: Find Engineering, Product & AI/ML Roles", images: [shareImage("/jobs", "AI Jobs: Find Engineering, Product & AI/ML Roles").url] },
  openGraph: {
    images: [shareImage("/jobs", "AI Jobs: Find Engineering, Product & AI/ML Roles")],
    title: "AI Jobs: Find Engineering, Product & AI/ML Roles",
    description:
      "Browse AI jobs across engineering, product, design, marketing, and AI/ML.",
    url: "/jobs",
  },
};

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
