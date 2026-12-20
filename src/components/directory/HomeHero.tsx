import "server-only";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import memberStyles from "@/app/members/members.module.css";
import { fetchApi } from "@/lib/api-server";
import { COMMUNITY_LABEL, COMMUNITY_SIZE } from "@/lib/community-count";
import HomeMemberPortrait from "./HomeMemberPortrait";
import HomeSkillPreview from "./HomeSkillPreview";
import { catalogOutputs } from "@/data/studio/catalog";
import { previewAsset } from "@/data/studio/catalog-page";
import { homeMcpExamples } from "@/data/home-selections";
import styles from "./home-hero.module.css";

const PORTRAIT_COUNT = 7;
type Portrait = { username: string; name?: string | null; avatar?: string | null };

export async function HomeMembers({ joinedLast7Days }: { joinedLast7Days?: number }) {
  const options = { revalidate: 60, timeoutMs: 1500 };
  // Older directory versions expose public profiles only through the members list.
  const data = await fetchApi<{ members: Portrait[] }>("/users/home/portraits", options)
    ?? await fetchApi<{ members: Portrait[] }>(`/users?per_page=${PORTRAIT_COUNT}&sort=recent`, options);
  const members = data?.members.slice(0, PORTRAIT_COUNT) ?? [];
  const joined = typeof joinedLast7Days === "number" && Number.isSafeInteger(joinedLast7Days) && joinedLast7Days >= 0
    ? `${joinedLast7Days.toLocaleString("en-US")} joined in the last 7 days` : null;
  const total = (
    <span className={styles.total} title="Community estimate including offline members">
      <strong>{COMMUNITY_SIZE}</strong> community members
      {joined && <span className={styles.joined}>{joined}</span>}
    </span>
  );
  if (!members.length) {
    return <Link className={styles.membersLink} href="/members" prefetch={false}>{total} <ArrowRight size={14} aria-hidden /></Link>;
  }
  return (
    <nav className={styles.portraits} data-joins={joined ? "" : undefined} aria-label="Community members">
      {members.map(({ name, username, avatar }) => (
        <Link key={username} className={`${memberStyles.face} ${styles.profile}`} href={`/u/${encodeURIComponent(username)}`} prefetch={false}
          aria-label={`${name?.trim() || username} (@${username})`}>
          <HomeMemberPortrait avatar={avatar ?? undefined} initial={(name?.trim() || username)[0]?.toUpperCase()} />
          <span className={memberStyles.tip} aria-hidden>@{username}</span>
        </Link>
      ))}
      <Link href="/members" prefetch={false} className={styles.directoryLink}
        aria-label={`${COMMUNITY_LABEL}, ${joined ? joined + ", " : ""}browse public profiles`}>
        <span className={`${memberStyles.face} ${memberStyles.seeAll}`} aria-hidden>10+</span>
        {total}
      </Link>
    </nav>
  );
}

// Editorial picks, in display order. Send only the small preview files to the browser.
export function featuredSkillSlides() {
  const picks = [
    ["editorial-illustration-01", "illustration"],
    ["motion-vector-draw-on-01", "alpine"],
    ["sculptural-vessels-01", "model"],
    ["mini-characters-01", "model"],
    ["layered-paper-cover-01", "paper"],
    ["surreal-product-campaign-01", "clouds"],
    ["engraved-story-cover-01", "engraving"],
    ["calm-clay-og-02", "clay"],
    ["isometric-workflow-scene-01", "studio"],
    ["avatar-character-02", "character"],
  ] as const;
  return picks.flatMap(([id, layout]) => {
    const item = catalogOutputs.find(output => output.id === id);
    if (!item) return [];
    const poster = previewAsset(item.assetId);
    const file = poster.files.find(image => image.width === 960) ?? poster.files[0];
    if (!file) return [];
    const clip = item.motionId && previewAsset(item.motionId, true).files.find(source => source.mime === "video/mp4");
    return [{
      layout, href: item.href, slug: item.skillSlug, title: item.skill.replace(/^Motion · /, ""),
      alt: poster.alt, image: file.url, srcSet: poster.files.map(image => `${image.url} ${image.width}w`).join(", "),
      video: clip ? clip.url : undefined,
    }];
  });
}

function DirectoryPreview() {
  const slides = featuredSkillSlides();
  const connectors = homeMcpExamples.filter(item => ["github", "figma", "slack", "notion"].includes(item.slug));

  return (
    <nav className={styles.examples} aria-label="Directory examples">
      {slides.length > 0 && <HomeSkillPreview slides={slides} />}
      {/* The center of the drawing meets the telephone cord in the opening illustration. */}
      <svg className={styles.threads} aria-hidden="true" viewBox="0 0 500 300" fill="none">
        <path d="M159 137C125 109 163 85 131 78S88 91 84 60" />
        <path d="M159 137C116 161 114 125 96 125C79 125 84 144 94 140S91 110 43 132" />
        <path d="M159 137C144 179 123 151 110 184S86 203 70 210" />
        <path d="M159 137C185 174 144 184 150 234" />
        <path d="M159 137C197 109 172 102 189 87S186 60 179 57" />
        <g className={styles.sketch}>
          <path d="M194 138c21-14 51-25 72-5 11 10-1 18-6 10-9-15 11-32 30-30m-6-5 7 5-6 7" />
          <path d="M444 75q0 11-9 12 9 0 9 11 1-11 10-11-9-1-10-12ZM465 66v10m-5-5h10" />
        </g>
      </svg>
      <Link className={styles.protocol} href="/mcp" prefetch={false} aria-label="Browse MCP servers">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M1.5 12.5 10.5 3.5A3.18 3.18 0 0 1 15 8l-6.75 6.75M10.5 8l-6.75 6.75a3.18 3.18 0 0 0 4.5 4.5L15 12.5M6 17 15 8a3.18 3.18 0 0 1 4.5 4.5l-6.6 6.6a1 1 0 0 0 0 1.4l1.6 1.6" />
        </svg>
      </Link>
      <Link className={styles.connectors} href="/connectors" prefetch={false} aria-label="Browse connectors">
        <span className={styles.hub}>
          {/* eslint-disable-next-line @next/next/no-img-element -- existing vector mark */}
          <img alt="" src="/studio/hosts/claude-color.svg" width="48" height="48" />
        </span>
        {connectors.map(item => <span className={styles.appMark} data-service={item.slug} key={item.slug}>
          {/* eslint-disable-next-line @next/next/no-img-element -- existing local connector icons */}
          <img alt="" src={item.iconUrl} width="32" height="32" />
        </span>)}
      </Link>
    </nav>
  );
}

export default function HomeHero() {
  return (
    <header className={styles.hero} data-hero="home">
      <div className={styles.pitch}>
        <h1>
          Discover the best{" "}
          <span className={styles.topics}>
            {["resources", "MCP servers", "skills", "agents"].map((topic, i) => (
              <span key={topic} aria-hidden={i !== 0}><span>{topic}</span> for Claude.</span>
            ))}
          </span>
        </h1>
        <p>
          Start with a <Link href="/web-design">website template</Link>, make a{" "}
          <Link href="/skills?output=Video">launch video</Link> or{" "}
          <Link href="/launches">share your app</Link> with the Claude community.
        </p>
        <Suspense fallback={
          <div className={styles.portraits} aria-hidden="true">
            {Array.from({ length: PORTRAIT_COUNT + 1 }, (_, i) =>
              <span key={i} className={`${memberStyles.face} ${memberStyles.facePlaceholder}`} />)}
          </div>
        }>
          <HomeMembers />
        </Suspense>
      </div>
      <DirectoryPreview />
    </header>
  );
}
