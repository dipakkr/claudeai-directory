import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { artifactFormats } from "../artifacts";
import { exploreMetadata } from "../metadata";
import { findArtifact } from "../community-artifacts";
import CopyRecipe from "./CopyRecipe";
import InteractivePreview from "./InteractivePreview";
import styles from "./detail.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artifact = await findArtifact(slug);
  if (!artifact) return { title: "Artifact preview" };
  return exploreMetadata(`/explore/${encodeURIComponent(artifact.slug)}`, artifact.title, artifact.description);
}

export default async function ArtifactDetail({ params }: Props) {
  const { slug } = await params;
  const artifact = await findArtifact(slug);
  if (!artifact) notFound();
  const format = artifactFormats.find((item) => item.id === artifact.format);
  const formatHref = `/explore?format=${artifact.format}`;
  const preview = artifact.preview ?? (
    artifact.slidesHref
      ? { href: artifact.slidesHref, label: "View all slides" }
      : !artifact.video && artifact.image
        ? { href: artifact.image, label: "Open full image" }
        : undefined
  );
  const downloads = artifact.downloads ?? [];

  return (
    <div className={styles.container}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link href="/explore/library">
          <ArrowLeft size={16} aria-hidden="true" /> Explore
        </Link>
        {format && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={formatHref}>{format.label}</Link>
          </>
        )}
      </nav>

      <header className={styles.heading}>
        <h1>{artifact.title}</h1>
        <p>{artifact.description}</p>
        {artifact.community?.author && <p>Shared by <Link className="underline" href={`/u/${encodeURIComponent(artifact.community.author)}`}>@{artifact.community.author}</Link></p>}
      </header>

      <div className={styles.detail}>
        <section className={styles.inspect} aria-labelledby="artifact-preview">
          <h2 id="artifact-preview">Artifact preview</h2>
          {preview?.embedded ? (
            <InteractivePreview href={preview.href} title={artifact.title} />
          ) : (
            <div className={`${styles.media} ${artifact.format === "mobile" ? styles.portrait : ""}`}>
              {artifact.community && !artifact.image ? (
                <a href={preview?.href} className={styles.openProject} target="_blank" rel="noopener noreferrer nofollow ugc">
                  {artifact.title} <ArrowUpRight size={20} aria-hidden />
                </a>
              ) : artifact.video ? (
                <video
                  aria-label={`${artifact.title} video preview`}
                  className={styles.video}
                  src={artifact.video}
                  poster={artifact.image}
                  controls
                  playsInline
                  preload="none"
                />
              ) : artifact.image && (
                <Image
                  alt={`Preview of ${artifact.title}`}
                  src={artifact.image}
                  referrerPolicy="no-referrer"
                  fill
                  preload
                  unoptimized
                  sizes="(max-width: 800px) 100vw, 60vw"
                  className={styles.image}
                />
              )}
            </div>
          )}
          {preview && (
            <div className={styles.assetActions}>
              <a href={preview.href} target="_blank" rel="noopener noreferrer">
                {preview.label} <ArrowUpRight size={15} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {artifact.community?.thread && <a href={artifact.community.thread} target="_blank" rel="noopener noreferrer nofollow ugc">
                Read the Claude thread <ArrowUpRight size={15} aria-hidden />
              </a>}
              {artifact.community?.video && <a href={artifact.community.video} target="_blank" rel="noopener noreferrer nofollow ugc">
                Watch demo <ArrowUpRight size={15} aria-hidden />
              </a>}
            </div>
          )}
          {downloads.length > 0 && (
            <section className={styles.exampleFiles} aria-labelledby="artifact-files">
              <h3 id="artifact-files">Example files</h3>
              <div className={styles.assetActions}>
                {downloads.map(({ href, label }) => (
                  <a key={href} href={href} download>
                    <Download size={15} aria-hidden="true" /> Download {label}
                  </a>
                ))}
              </div>
            </section>
          )}
        </section>

        <div className={styles.usage}>
          {artifact.recipe ? <section className={styles.recipe} aria-labelledby="artifact-recipe">
            <h2 id="artifact-recipe">Adapt this workflow</h2>
            <p>Add your project details and take the tailored prompt to Claude.</p>
            <CopyRecipe recipe={artifact.recipe} inputs={artifact.inputs} />
            {artifact.tools.length > 0 && (
              <div className={styles.recipeTools}>
                <h3>Tools for this workflow</h3>
                <ul className={styles.tools}>
                  {artifact.tools.map((tool) => <li key={tool}>{tool}</li>)}
                </ul>
              </div>
            )}
          </section> : (
            <section className={styles.recipe}>
              <h2>Explore the original</h2>
              <p>Open the artifact{artifact.community?.thread ? " and its shared conversation" : ""} to see how it works.</p>
              <Link href={formatHref} className={styles.skill}>More {format?.label.toLowerCase()} <ArrowRight size={15} aria-hidden /></Link>
            </section>
          )}
          {artifact.skillHref && (
            <section className={styles.related} aria-labelledby="artifact-skill">
              <div>
                <h2 id="artifact-skill">Related skill</h2>
                <p>See the skill’s workflow, setup requirements, and access options.</p>
              </div>
              <Link href={artifact.skillHref} className={styles.skill}>
                View skill <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
