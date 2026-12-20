"use client";

import Link from "next/link";
import indexStyles from "@/components/directory/directory-index.module.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { topics } from "@/data/claude-for/topics";
import { useGuides } from "@/hooks/use-guides";
import { GuideCard } from "@/components/guides/GuideCard";
import type { Guide } from "@/types";

function UseCases() {
  return (
    <nav aria-label="Claude use cases" className="my-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-3 text-sm">
      <span className="text-muted-foreground">Use cases</span>
      {topics.map(({ title, slug }) => (
        <Link key={slug} className="inline-flex items-center gap-1.5 font-medium hover:text-primary" href={"/claude-for-" + slug}>
          {title} <ArrowUpRight size={14} className="text-primary" aria-hidden />
        </Link>
      ))}
    </nav>
  );
}

export default function GuidesClient({
  initialData,
  builderPreview = false,
}: {
  initialData: Guide[];
  builderPreview?: boolean;
}) {
  const { data: guides } = useGuides({}, { initialData });

  if (builderPreview) {
    return (
      <main className={indexStyles.index}>
        <h1 className={indexStyles.title}>Guides</h1>
        <p className={indexStyles.description}>
          Step-by-step lessons for building with Claude, from the basics to production agents.
        </p>

        <UseCases />
        <section aria-labelledby="guide-list-title">
          <div className={indexStyles.meta}>
            <h2 id="guide-list-title" className={indexStyles.metaLabel}>All guides</h2>
            <p>{guides?.length ?? 0} {guides?.length === 1 ? "guide" : "guides"}</p>
          </div>
          {guides?.length ? (
            <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-3">
              {guides.map((guide) => <GuideCard key={guide.id} guide={guide} />)}
            </div>
          ) : (
            <div className={indexStyles.empty}>
              <p className={indexStyles.emptyLead}>No guides to display</p>
              <Link href="/explore/library" className={indexStyles.action}>Browse examples</Link>
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container py-10 max-w-7xl">
          <div className="mb-10">
            <div className="flex justify-between items-end mb-4">
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[var(--cad-accent-soft)] text-primary border border-border">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-foreground">Guides</h1>
                </div>
                <p className="text-base text-muted-foreground max-w-2xl leading-relaxed">
                  Structured guides to master Claude AI, from basics to building production agents.
                </p>
              </div>
            </div>
          </div>

          <UseCases />
          {guides && guides.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <GuideCard key={guide.id} guide={guide} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <BookOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No guides found.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
