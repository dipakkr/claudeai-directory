import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { designs } from "@/data/website-designs";
import { findTemplate, templateCards } from "@/data/web-templates";
import { TemplateGrid } from "../TemplateGallery";
import TemplateViewer from "./TemplateViewer";
import styles from "../gallery.module.css";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findTemplate(slug);
  if (!project) notFound();
  const title = project.title + " template for Claude";
  const description = project.summary;
  const canonical = "/web-design/" + slug;
  const images = ["/design-previews/templates/" + slug + ".webp"];
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function TemplatePage({ params }: Props) {
  const { slug } = await params;
  const project = findTemplate(slug);
  if (!project) notFound();
  const { title, category, summary, example, components, tasks, integrations, design } = project;
  const systems = designs.map(({ slug, brand, light, dark, display, radius, rules }) => ({
    slug,
    brand,
    light,
    dark,
    display,
    radius,
    rules,
    ...(slug === design.slug ? project.palette : undefined),
  }));
  const related = templateCards.filter((t) => t.category === category && t.slug !== slug);
  return (
    <>
      <TemplateViewer
        key={slug}
        project={{
          slug,
          title,
          category,
          summary,
          example,
          components,
          tasks,
          integrations,
          system: design.slug,
        }}
        systems={systems}
      />
      <section className={styles.collection} aria-labelledby="related">
        <h2 id="related">More {category} templates</h2>
        <TemplateGrid items={related} />
      </section>
    </>
  );
}
