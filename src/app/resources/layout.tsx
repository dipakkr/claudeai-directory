import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Claude AI Resources: Tools, Templates and Utilities" },
  description:
    "Discover resources, tools, templates, and utilities for working with Claude AI. Community-curated and regularly updated.",
  alternates: { canonical: "/resources" },
  twitter: { card: "summary_large_image", title: "Resources: Claude AI Tools, Templates & Utilities", images: [shareImage("/resources", "Resources: Claude AI Tools, Templates & Utilities").url] },
  openGraph: {
    images: [shareImage("/resources", "Resources: Claude AI Tools, Templates & Utilities")],
    title: "Resources: Claude AI Tools, Templates & Utilities",
    description:
      "Discover resources, tools, templates, and utilities for working with Claude AI.",
    url: "/resources",
  },
};

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
