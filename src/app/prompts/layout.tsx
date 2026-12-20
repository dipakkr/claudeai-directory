import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

const title = "Claude Prompt Library";
const description = "Copy prompts for Claude to study a new topic, review code, draft an email or analyze a document. Browse by category or search for a task.";
const path = "/prompts";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, images: [shareImage(path, title)] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage(path, title).url] },
};

export default function PromptsLayout({ children }: { children: React.ReactNode }) {
  return directoryLayoutEnabled ? <DirectoryShell>{children}</DirectoryShell> : children;
}
