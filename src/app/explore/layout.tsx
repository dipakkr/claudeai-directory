import type { Metadata } from "next";
import DirectoryShell from "@/components/directory/DirectoryShell";

export const metadata: Metadata = {
  title: "Explore | Artifacts, prompts and workflows",
  description: "Browse finished examples, see how they were made, and build your own version with Claude or your preferred agent.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function BuilderLayout({ children }: { children: React.ReactNode }) {
  return <DirectoryShell><main>{children}</main></DirectoryShell>;
}
