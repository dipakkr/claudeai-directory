import { shareMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { findDesign } from "@/data/website-designs";
import WebsiteViewer from "@/app/web-design-systems/[slug]/WebsiteViewer";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const design = findDesign((await params).slug, "apps");
  if (design) return { ...shareMetadata(`/apps/${design.slug}`, `${design.brand} Design System`, design.summary), title: `${design.brand} Design System`, description: design.summary };
}

export default async function AppPage({ params }: Props) {
  const design = findDesign((await params).slug, "apps");
  if (!design) notFound();
  return <WebsiteViewer catalog="apps" key={design.slug} design={design} />;
}
