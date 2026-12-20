import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findDesign } from "@/data/website-designs";
import { templateCards } from "@/data/web-templates";
import { TemplateGrid } from "../../web-design/TemplateGallery";
import styles from "../../web-design/gallery.module.css";
import WebsiteViewer from "./WebsiteViewer";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const design = findDesign((await params).slug);
  if (!design) notFound();
  const title = `${design.brand} Design System`;
  const description = design.summary;
  const canonical = `/web-design-systems/${design.slug}`;
  const images = [`/design-previews/${design.slug}.webp`];
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function WebsitePage({ params }: Props) {
  const design = findDesign((await params).slug);
  if (!design) notFound();
  const matching = templateCards.filter(card => card.system === design.slug);
  return <>
    <WebsiteViewer key={design.slug} design={design} />
    {!!matching.length && <section className={styles.collection}>
      <h2>Templates built with {design.brand}</h2>
      <TemplateGrid items={matching}/>
    </section>}
  </>;
}
