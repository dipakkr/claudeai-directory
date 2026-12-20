import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

const title = "Claude Connectors and Setup Guides";
const description = "Find a connector by app or category, compare available MCP tools and follow setup guides for Obsidian, WordPress and Home Assistant.";
const path = "/connectors";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, images: [shareImage(path, title)] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage(path, title).url] },
};

export default function ConnectorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
