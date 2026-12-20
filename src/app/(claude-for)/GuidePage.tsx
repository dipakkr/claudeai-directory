import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, ChevronRight,
  Github, Linkedin, MessageCircle, Play,
} from "lucide-react";
import ResourceFrame from "@/components/directory/ResourceFrame";
import GuideVideoLink from "./GuideVideoLink";
import { BreadcrumbSchema, JsonLd } from "@/components/seo/JsonLd";
import { topics, type TopicSlug } from "@/data/claude-for/topics";
import { collections } from "@/data/claude-for/collections";
import styles from "./guide.module.css";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";
const platforms = { GitHub: Github, LinkedIn: Linkedin, Reddit: MessageCircle, Article: BookOpen };
const external = { target: "_blank", rel: "noopener noreferrer" };

export function guideMetadata(slug: TopicSlug): Metadata {
  const { title } = collections[slug];
  const topic = topics.find(item => item.slug === slug)!;
  const { description } = topic;
  const url = "/claude-for-" + slug;
  const image = { url: "/og/claude-for-" + slug + ".png", width: 1200, height: 630, alt: topic.title };
  return {
    title: { absolute: title },
    description,
    keywords: null,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, images: [image], siteName: "Claude AI Directory" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function GuidePage({ slug }: { slug: TopicSlug }) {
  const { title, description } = topics.find(item => item.slug === slug)!;
  const { video, resources } = collections[slug];
  const watch = "https://www.youtube.com/watch?v=" + video.id;
  const url = site + "/claude-for-" + slug;
  const related = topics.filter(item => item.slug !== slug);
  const breadcrumbs = [
    { name: "Home", url: site },
    { name: "Guides", url: site + "/guides" },
    { name: title, url },
  ];
  const citations = new Set([watch, ...resources.map(r => r.href)]);

  return (
    <ResourceFrame>
      <BreadcrumbSchema items={breadcrumbs} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        mainEntityOfPage: url,
        image: site + "/og/claude-for-" + slug + ".png",
        author: { "@type": "Organization", name: "Claude AI Directory", url: site },
        citation: [...citations],
      }} />
      <main className={styles.guide}>
        <header className={styles.hero}>
          <div className={styles.wrap}>
            <div>
              <nav className={styles.crumbs} aria-label="Breadcrumb">
                <Link href="/">Home</Link><ChevronRight size={13} aria-hidden />
                <Link href="/guides">Guides</Link><ChevronRight size={13} aria-hidden />
                <span aria-current="page">{title}</span>
              </nav>
              <h1>Claude for <em>{title.slice("Claude for ".length)}</em></h1>
              <p>{description}</p>
              <div className={styles.actions}>
                <a className={styles.start} href="#guide">Video walkthrough <ArrowDown size={16} aria-hidden /></a>
                <a href="#resources">Browse resources <ArrowDown size={15} aria-hidden /></a>
              </div>
            </div>
            <Image src={"/claude-for/" + slug + ".svg"} width={520} height={500} unoptimized alt="" />
          </div>
        </header>

        <article className={styles.wrap}>
          <section id="guide" className={styles.demo} aria-labelledby="demo-title">
            <GuideVideoLink className={styles.preview} videoId={video.id} title={video.title} label={`Play video — ${video.title}, ${video.duration}`}>
              <Image src={`https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`} alt="" width={1280} height={720} unoptimized />
              <span><Play size={13} fill="currentColor" aria-hidden /> Play video</span>
              <span className={styles.duration}>{video.duration}</span>
            </GuideVideoLink>
            <div>
              <p className={styles.kicker}>Video walkthrough</p>
              <h2 id="demo-title">{video.title}</h2>
              <p className={styles.description}>{video.description}</p>
              <ul className={styles.moments} aria-label="Jump to a moment">
                {video.moments.map(({ seconds, label }) => (
                  <li key={seconds}>
                    <GuideVideoLink videoId={video.id} title={video.title} seconds={seconds}>
                      <span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
                      {label}
                    </GuideVideoLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="resources" className={styles.resources} aria-labelledby="resources-title">
            <p className={styles.kicker}>Selected resources</p>
            <h2 id="resources-title">Tools and community discussions</h2>
            <ul>
              {resources.map(({ platform, author, href, label, note, metric }) => {
                const Icon = platforms[platform];
                return (
                  <li key={href}>
                    <a href={href} {...external}>
                      <Icon size={19} aria-hidden />
                      <div>
                        <span className={styles.meta}>{platform} · {author}{metric && " · " + metric}</span>
                        <h3>{label}</h3>
                        <p>{note}</p>
                      </div>
                      <ArrowUpRight size={17} aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className={styles.asOf}>Public counts checked on <time dateTime="2026-12-18">18 December 2026</time>.</p>
          </section>
          <nav className={styles.related} aria-label="Related guides">
            {related.map(topic => (
              <Link key={topic.slug} href={"/claude-for-" + topic.slug}>
                {topic.title} <ArrowRight size={16} aria-hidden />
              </Link>
            ))}
          </nav>
        </article>
      </main>
    </ResourceFrame>
  );
}
