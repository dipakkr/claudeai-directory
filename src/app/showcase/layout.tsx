import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Claude App Showcase: MCP Apps, Agents & Workflows",
  description:
    "Explore apps launched by Claude community builders. Meet the makers, read their product descriptions and share feedback, or submit your own app.",
  alternates: { canonical: "/showcase" },
  twitter: { card: "summary_large_image", title: "Claude App Showcase: MCP Apps, Agents & Workflows", images: [shareImage("/showcase", "Claude App Showcase: MCP Apps, Agents & Workflows").url] },
  openGraph: {
    images: [shareImage("/showcase", "Claude App Showcase: MCP Apps, Agents & Workflows")],
    title: "Claude App Showcase: MCP Apps, Agents & Workflows",
    description:
      "Explore apps launched by Claude community builders. Meet the makers and share feedback on their products.",
    url: "/showcase",
  },
};

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
