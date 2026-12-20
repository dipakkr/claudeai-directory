import { fetchApi } from "@/lib/api-server";
import type { SponsorPlacements } from "@/lib/sponsors";
import type { Reach } from "@/components/advertise/SponsorReach";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import Script from "next/script";
import { OpenPanelComponent } from '@openpanel/nextjs';
import { ExternalLinkTracker } from "@/components/tracking/ExternalLinkTracker";
import { VisitBeacon } from "@/components/tracking/VisitBeacon";
import { ViewAsBanner } from "@/components/layout/ViewAsBanner";
import { ReleaseSummaryProvider } from "@/components/layout/ReleaseMenu";
import { RELEASE_SUMMARY } from "./anthropic-claude-release-timelines/timeline-data";
import { LaunchImpressions } from "@/components/tracking/LaunchImpressions";
import { KeyClickTracker } from "@/components/tracking/KeyClickTracker";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { Suspense } from "react";
import { directoryLayoutEnabled, PersistentDirectoryLayout } from "@/components/directory/DirectoryShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Display serif for page titles — the "Claude" half of the look.
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";

const DEFAULT_TITLE = "Claude AI Directory: MCP Servers, Skills & Agents";
const DEFAULT_DESCRIPTION =
  "Find Claude MCP servers, Claude Code skills, agents and prompts. Browse install commands, setup guides and community resources for building with Claude.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Claude AI Directory",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Claude AI directory",
    "Claude directory",
    "Claude Skills",
    "Claude Code skills",
    "Claude MCP servers",
    "MCP servers for Claude",
    "MCP directory",
    "Claude Agents",
    "Claude Code Agents",
    "Claude Code",
  ],
  authors: [{ name: "ClaudeAI Directory" }],
  creator: "ClaudeAI Directory",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "ClaudeAI Directory",
    images: [DEFAULT_OG_IMAGE],
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE.url],
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    verify: "EcUYlKLNirUdx7ZEBvQ0fJMW5Qma7fce",
  },
  // No site-wide canonical here: a default would point every page without its
  // own canonical at the homepage. Each route sets `alternates.canonical`.
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialReach, initialSponsors] = await Promise.all([
    fetchApi<Reach>("/stats/open?days=7", { revalidate: 600, timeoutMs: 2500 }),
    fetchApi<SponsorPlacements>("/sponsors/placements", { revalidate: 30, timeoutMs: 2500 }),
  ]);
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${sourceSerif.variable} ${geistMono.variable} antialiased overflow-x-hidden`}
      >
        {/* Apply session layout choices before the first frame, including streamed route skeletons. */}
        {directoryLayoutEnabled && <script dangerouslySetInnerHTML={{ __html: `
          try {
            const root = document.documentElement;
            root.toggleAttribute("data-cad-hide-banner", sessionStorage.getItem("cad:skills-dismissed") === "1");
            root.toggleAttribute("data-cad-hide-rail", sessionStorage.getItem("cad:sidebar-collapsed") === "1");
          } catch {}
        ` }} />}
        <Providers initialReach={initialReach} initialSponsors={initialSponsors}>
          {/* Discord announcement banner paused; the component stays in components/layout/AnnouncementBanner.tsx. */}
          <ViewAsBanner />
          {/* Side ad rails paused; the component stays in components/layout/SideAdBillboards.tsx. */}
          <ExternalLinkTracker />
          <VisitBeacon />
          <LaunchImpressions />
          {/* useSearchParams needs a Suspense boundary */}
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <ReleaseSummaryProvider value={RELEASE_SUMMARY}>{directoryLayoutEnabled ? <PersistentDirectoryLayout>{children}</PersistentDirectoryLayout> : children}</ReleaseSummaryProvider>
        </Providers>

        {process.env.NODE_ENV === "production" && <>
        {/* Google Analytics */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-ZPWBYERBTY"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-ZPWBYERBTY');
          `}
        </Script>
        <OpenPanelComponent
          clientId="3c0fbc66-1ebf-4993-ae25-7598616931c5"
          apiUrl="https://analytics.tooljunction.io/api"
          trackScreenViews={true}
          trackAttributes={true}
        />
        <KeyClickTracker />
        </>}
      </body>
    </html>
  );
}
