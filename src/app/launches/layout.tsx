import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Weekly Launch Leaderboard | Apps Built with Claude",
  description:
    "Discover new apps built with Claude every Wednesday, upvote your favorites and browse previous launch weeks.",
  alternates: { canonical: "/launches" },
  twitter: { card: "summary_large_image", title: "Weekly Launch Leaderboard | Apps Built with Claude", images: [shareImage("/launches", "Weekly Launch Leaderboard | Apps Built with Claude").url] },
  openGraph: {
    images: [shareImage("/launches", "Weekly Launch Leaderboard | Apps Built with Claude")],
    title: "Weekly Launch Leaderboard | Apps Built with Claude",
    description:
      "Explore apps launched by Claude community builders. Meet the makers and share feedback on their products.",
    url: "/launches",
  },
};

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
