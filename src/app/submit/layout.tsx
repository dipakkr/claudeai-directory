import ResourceFrame from "@/components/directory/ResourceFrame";
import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

const TITLE = "Submit a Claude Skill, MCP Server or Agent";
const DESCRIPTION =
  "List a skill, MCP server or agent for free. Share a GitHub repository, check the detected details and submit for review. Apps have a separate weekly launch.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/submit" },
  twitter: { card: "summary_large_image", title: TITLE, images: [shareImage("/submit", TITLE).url] },
  openGraph: { images: [shareImage("/submit", TITLE)], title: TITLE, description: DESCRIPTION, url: "/submit" },
};

export default function SubmitLayout({ children }: { children: React.ReactNode }) {
  return <ResourceFrame className="min-h-screen bg-background">{children}</ResourceFrame>;
}
