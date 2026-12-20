import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CollectionBanner from "@/components/directory/CollectionBanner";
import { BreadcrumbSchema, CollectionPageSchema } from "@/components/seo/JsonLd";
import { exploreMetadata, siteUrl } from "./metadata";
import { selections } from "./public-artifacts";
import type { ExampleParams } from "./catalog-query";
import { curatedPosts } from "./curated-posts";
import ArtifactSelections, { ArtifactPreview } from "./ArtifactSelections";
import ArtifactDialog from "./submit/ArtifactDialog";
import PostCover from "./PostCover";
import indexStyles from "@/components/directory/directory-index.module.css";
import styles from "./curated.module.css";

const description = "Discover public Claude artifacts, browse projects shared on X, and submit your own work for review.";
type Props = { searchParams: Promise<ExampleParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const index = process.env.NODE_ENV === "production"
    && ["https://www.claudeai.directory", "https://claudeai.directory"].includes(siteUrl)
    && !Object.keys(await searchParams).length;
  return {
    ...exploreMetadata("/explore", "Claude Explore | Artifacts and projects", description),
    robots: { index, follow: true, googleBot: { index, follow: true } },
  };
}

const published = selections.flatMap(group => group.items);
const garden = published.find(item => item.id === "FcCuRn2WfASyx1AkWKwETr");
const fogline = published.find(item => item.id === "QTNptEkt2RJK7qngF45bcp");
const loops = curatedPosts.find(post => post.href === "https://x.com/ClaudeDevs/status/2074208949205881033");

const authors = {
  trq212: { name: "Thariq", avatar: "/authors/trq212.jpg" },
  ClaudeDevs: { name: "Claude Developers", avatar: "/studio/hosts/claude-color.svg" },
};

const dateLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function ExplorePage({ searchParams }: Props) {
  // Preserve existing links to specific artifact formats, searches and bookmarks.
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["format", "q", "access", "page", "view", "sort"] as const) {
    const value = params[key];
    if (value) query.set(key, Array.isArray(value) ? value[0] : value);
  }
  if (query.size) redirect(`/explore/library?${query}`);

  return (
    <>
      <CollectionPageSchema name="Claude Explore" description={description} url={`${siteUrl}/explore`} />
      <BreadcrumbSchema items={[{ name: "Home", url: siteUrl }, { name: "Claude Explore", url: `${siteUrl}/explore` }]} />
      <CollectionBanner
        title={<>Claude <em>Explore.</em></>}
        description="Discover what people build with Claude. Share your own artifact or a public X post."
        artwork={<div className={styles.showcase} role="group" aria-label="Featured work">
          {[garden, fogline].map(item => {
            if (!item) return null;
            const credit = `${item.title} by ${item.creator}`;
            return <a key={item.id} href={`https://claude.ai/artifact/${item.id}`} target="_blank" rel="noopener noreferrer"
              aria-label={`${credit} (opens in a new tab)`} title={credit}>
              <ArtifactPreview item={item} alignLeft={item === garden} />
            </a>;
          })}
          {loops && <a href={loops.href} target="_blank" rel="noopener noreferrer"
            title={`${loops.title} by ${authors.ClaudeDevs.name}`}
            aria-label={`${loops.title} by ${authors.ClaudeDevs.name} on X (opens in a new tab)`}>
            <PostCover id={loops.cover} fallback={loops.title} />
          </a>}
        </div>}
      >
        <div className={styles.actions}>
          <Link href="/explore/library" prefetch={false}>Browse artifacts <ArrowRight size={16} aria-hidden /></Link>
          <ArtifactDialog />
        </div>
      </CollectionBanner>
      <div className={indexStyles.index}>
        <ArtifactSelections />
        <section aria-labelledby="from-x">
          <h2 id="from-x" className={styles.heading}>Handpicked on X</h2>
          <ul className={styles.grid} aria-label="Handpicked posts from X">
            {curatedPosts.map(({ href, title, cover, date, summary }) => {
              const handle = new URL(href).pathname.split("/")[1];
              const author = authors[handle as keyof typeof authors];
              return (
                <li key={href}>
                  <article>
                    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.post}>
                      <Image src={author.avatar} alt="" width={42} height={42} unoptimized
                        className={styles.avatar} data-handle={handle} />
                      <div className={styles.byline}>
                        <strong>{author.name}</strong>
                        <span>@{handle}</span>
                        <time dateTime={date}>{dateLabel.format(new Date(date))}</time>
                      </div>
                      <svg className={styles.logo} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                      <div className={styles.article}>
                        <PostCover id={cover} />
                        <div className={styles.copy}>
                          <h3>{title}</h3>
                          <p>{summary}</p>
                        </div>
                      </div>
                      <span className="sr-only">Read on X in a new tab</span>
                    </a>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
