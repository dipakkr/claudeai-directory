import type { Metadata } from "next";
import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import ResourceFrame from "@/components/directory/ResourceFrame";
import CheatsheetClient from "./CheatsheetClient";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Claude Code Cheatsheet: Complete Reference",
  alternates: { canonical: "/cheatsheet" },
  description:
    "Complete Claude Code reference: keyboard shortcuts, slash commands, MCP servers, hooks, subagents, permissions, and more.",
  openGraph: {
    images: [shareImage("/cheatsheet", "Claude Code Cheatsheet: Complete Reference")],
    title: "Claude Code Cheatsheet: Complete Reference",
    description:
      "Complete Claude Code reference: keyboard shortcuts, slash commands, MCP servers, hooks, subagents, permissions, and more.",
    url: "https://www.claudeai.directory/cheatsheet",
    siteName: "Claude AI Directory",
    type: "website",
  },
  twitter: {
    images: [shareImage("/cheatsheet", "Claude Code Cheatsheet: Complete Reference").url],
    card: "summary_large_image",
    title: "Claude Code Cheatsheet | Complete Reference Guide",
    description:
      "Complete Claude Code reference: keyboard shortcuts, slash commands, MCP servers, hooks, subagents, permissions, and more.",
  },
};

export default function CheatsheetPage() {
  return <ResourceFrame className="min-h-screen flex flex-col"><CheatsheetClient preview={directoryLayoutEnabled} /></ResourceFrame>;
}
