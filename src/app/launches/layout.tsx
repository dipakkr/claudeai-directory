import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

const title = "Weekly Launches Built with Claude";
const description = "Discover new apps built with Claude every Wednesday, meet the makers, vote for your favorites and browse past launch weeks.";
const path = "/launches";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, images: [shareImage(path, title)] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage(path, title).url] },
};

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
