import { mcpCatalog } from "@/lib/server/mcp-catalog";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import DiscoverListing from "@/components/directory/DiscoverListing";
import IntegrationLinks from "@/components/directory/IntegrationLinks";
import styles from "@/components/directory/directory-index.module.css";
import ConnectorsClient from "./ConnectorsClient";
import { mcpToItem } from "@/lib/directory";
import { listingRobots } from "@/lib/seo";
import { connectorGuides, liveGuides } from "@/data/connector-guides";
import { guideH1 } from "@/lib/connector-guides";

type ListingParams = Promise<{ category?: string; search?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: ListingParams }): Promise<Metadata> {
  return { robots: listingRobots(await searchParams) };
}

export default async function ConnectorsPage({ searchParams }: { searchParams: ListingParams }) {
  const [servers, params] = await Promise.all([
    mcpCatalog(),
    searchParams,
  ]);
  const guides = (process.env.NODE_ENV === "production" ? liveGuides() : connectorGuides).map((g) => ({
    slug: g.slug,
    app: g.app,
    title: guideH1(g),
    description: g.description,
  }));
  if (!directoryLayoutEnabled) return <ConnectorsClient initialServers={servers} guides={guides} />;

  const description = "Choose a setup guide or search for your app below. Open its MCP listing to check the available tools and connection options.";
  return (
    <DirectoryShell>
      <main className={styles.index}>
        <div className={styles.heading}>
          <div>
            <h1 className={styles.title}>Claude connectors</h1>
            <p className={styles.description}>{description}</p>
          </div>
          <Link href="/submit?type=mcp" className={styles.action}>Submit a connector</Link>
        </div>
        {guides.length > 0 && (
          <section aria-label="Setup guides" className="mt-5 grid gap-3 md:grid-cols-3">
            {guides.map((guide) => (
              <Link key={guide.slug} href={`/connectors/${guide.slug}`}
                className="rounded-lg border border-border bg-card p-4 hover:border-foreground/30">
                <h2 className="flex items-start justify-between gap-3 text-sm font-medium">
                  {guide.title}<ArrowUpRight size={16} aria-hidden className="shrink-0 text-muted-foreground" />
                </h2>
                <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-muted-foreground">{guide.description}</p>
              </Link>
            ))}
          </section>
        )}
        <IntegrationLinks from="connectors" />
        <Suspense>
          <DiscoverListing
            compact
            connectors
            compactHeader={false}
            type="mcp"
            title="Connectors"
            description={description}
            items={servers.map(mcpToItem)}
            searchPlaceholder="Search connectors"
            initialCategory={params.category}
            initialQuery={params.search}
          />
        </Suspense>
      </main>
    </DirectoryShell>
  );
}
