import type { Metadata } from "next";
import DirectoryShell from "@/components/directory/DirectoryShell";
import { shareImage } from "@/lib/seo";
import styles from "./websites.module.css";

const title = "Web Design Systems";
const description = "Compare design systems, preview working websites and download the HTML and design guidelines for your own project.";
const canonical = "/web-design-systems";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, images: [shareImage("/web-design-systems", title)] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage("/web-design-systems", title).url] },
  robots: { index: false, follow: false },
};

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return <DirectoryShell><main className={styles.main}>{children}</main></DirectoryShell>;
}
