import ResourceFrame from "@/components/directory/ResourceFrame";
import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import styles from "./timeline.module.css";
import ReleaseChart from "./ReleaseChart";
import { ldJson } from "@/lib/jsonld";
import type { Metadata } from "next";

import { ArrowDownRight, ArrowUpRight, Braces, Flag, Newspaper, Orbit, PanelsTopLeft, Share2, SquareTerminal } from "lucide-react";

import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import { ReleaseLink, CopyLinkButton, FilterBar, ResourceToggle, TimelineActions } from "./TimelineClient";
import XPostPreview from "./XPostPreview";
import { RELEASE_POSTS, releaseXLink } from "./release-posts";
import {
  CHRONO,
  CORRECTIONS_EMAIL,
  CURRENT_MODELS,
  ENTRIES,
  FAMILY_LABELS,
  GAP_BEFORE,
  GROUPS,
  GROUP_LABELS,
  LAST_UPDATED,
  LATEST_RELEASES,
  LAST_RELEASE_DATE,
  TIMELINE_MODIFIED,
  PAGE_PATH,
  STATS,
  formatDate,
  groupOf,
  names,
  yearOf,
  type TimelineEntry,
} from "./timeline-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

const TITLE = "Claude Release Timeline and Claude Code Release Dates";
const DESCRIPTION = `Claude launched on March 14, 2023. Track Claude model and Claude Code release dates, app updates and API changes through ${formatDate(LAST_RELEASE_DATE)}, with official sources.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PAGE_PATH, type: "article", modifiedTime: TIMELINE_MODIFIED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [`${PAGE_PATH}/opengraph-image`] },
};

// Newest first, grouped by year.
const NEWEST = [...CHRONO].reverse();
const YEARS = [...new Set(NEWEST.map((e) => yearOf(e.date)))];

const enc = encodeURIComponent;
const shareX = (text: string, url: string) => `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`;
const shareReddit = (title: string, url: string) => `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(title)}`;
const shareLinkedIn = (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`;

const PAGE_SHARE_TEXT = `${STATS.models} Claude models in ${Math.round(STATS.spanDays / 30.44)} months. The fastest gap between releases: ${STATS.fastest.days} days. Every Claude release, dated and sourced:`;

function entryShareText(e: TimelineEntry) {
  const when = formatDate(e.date, { month: "long", day: "numeric", year: "numeric" });
  return e.kind === "model" ? `${e.title} came out on ${when}. Every Claude model release, dated:` : `${e.title}: ${when}. The full Claude release timeline:`;
}

const tabs = [
  ["all", "All"],
  ["models", "Models"],
  ["code", "Claude Code"],
  ["products", "Apps"],
  ["api", "API & SDKs"],
  ["x", "X posts"],
] as const;
const families = GROUPS.filter((group) => !["code", "products", "api"].includes(group));

function entryGroups(entry: TimelineEntry) {
  return [groupOf(entry), ...(entry.kind === "model" ? ["models"] : []), ...(RELEASE_POSTS[entry.id] ? ["x"] : [])];
}

function ShareBar() {
  return (
    <>
      <CopyLinkButton url={PAGE_URL} />
      <a href={shareX(PAGE_SHARE_TEXT, PAGE_URL)} target="_blank" rel="noopener noreferrer">Share on X <ArrowUpRight size={14} /></a>
      <a href={shareReddit(`Every Claude model release, dated (${STATS.models} models since March 2023)`, PAGE_URL)} target="_blank" rel="noopener noreferrer">Reddit <ArrowUpRight size={14} /></a>
      <a href={shareLinkedIn(PAGE_URL)} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} /></a>
    </>
  );
}

function Statistics() {
  const s = STATS;
  const max = Math.max(...s.perYear.map((item) => item.count));
  const stats = [
    ["Public models", s.models, `Excludes ${s.restricted} restricted models`],
    ["Average gap", `${s.avgGap} days`, `Across ${s.releaseDays} release dates`],
    ["Shortest gap", `${s.fastest.days} days`, `${names(s.fastest.from)} to ${names(s.fastest.to)}`],
    ["Longest gap", `${s.longest.days} days`, `${names(s.longest.from)} to ${names(s.longest.to)}`],
    ["Opus versions", s.opus, `${s.opusLastYear} in the last 12 months`],
    ["Sonnet versions", s.sonnet, "Across all generations"],
    ["Haiku versions", s.haiku, "Includes Claude Instant"],
    ["Busiest year", s.busiestYear.year, `${s.busiestYear.count} models`],
  ];
  return <>
    <dl className={styles.metrics}>
      {stats.map(([label, value, note]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}<small>{note}</small></dd>
        </div>
      ))}
    </dl>
    <div className={styles.bars}>
      <h3>Public models by year</h3>
      {s.perYear.map(({ year, count }) => (
        <div key={year}>{year}<span><i style={{ width: `${100 * count / max}%` }} /></span>{count}</div>
      ))}
    </div>
    <p className={styles.note}>Gaps count days between distinct release dates. Models released on the same day count as one date.</p>
  </>;
}

const feeds = [
  ["Anthropic news", "https://www.anthropic.com/news", Newspaper],
  ["Claude app", "https://claude.com/changelog", PanelsTopLeft],
  ["API & SDKs", "https://platform.claude.com/docs/en/release-notes/overview", Braces],
  ["Claude Code", "https://code.claude.com/docs/en/changelog", SquareTerminal],
] as const;

const marks = {
  fable: { petals: 8, rx: 5, ry: 11, offset: 3 },
  opus: { petals: 12, rx: 2.2, ry: 6.5, offset: 7.2 },
  sonnet: { petals: 5, rx: 6.8, ry: 9.5, offset: 4.3 },
  haiku: { petals: 4, rx: 5.6, ry: 6.2, offset: 7.3 },
};

function ModelMark({ family }: { family: string }) {
  const { petals, rx, ry, offset } = marks[family as keyof typeof marks] ?? marks.fable;
  return (
    <svg width="28" height="28" viewBox="-16 -16 32 32" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.45" data-family={family}>
      {Array.from({ length: petals }, (_, i) => (
        <ellipse key={i} cy={-offset} rx={rx} ry={ry} transform={`rotate(${360 * i / petals})`} />
      ))}
    </svg>
  );
}

function Sidebar() {
  return <aside className={styles.side} aria-label="Release resources">
    <ResourceToggle />
    <section id="current-models" className={styles.models}>
      <h2>Current models</h2>
      {CURRENT_MODELS.map((m) => (
        <a key={m.id} href={`#${m.id}`} title={`Released ${formatDate(m.date)}${m.context ? ' · ' + m.context + ' context' : ''}`}>
          <ModelMark family={m.family!} />
          <span>{m.title}</span>
          <time dateTime={m.date}>{formatDate(m.date, { month: "short", day: "numeric" })}</time>
          <ArrowDownRight size={14} aria-hidden />
        </a>
      ))}
    </section>
    <section className={styles.feeds} id="release-sources">
      <h2 id="official-feeds">Official sources</h2>
      {feeds.map(([label, href, Icon]) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer">
          <Icon size={15} aria-hidden /> {label}<ArrowUpRight size={14} aria-hidden />
        </a>
      ))}
    </section>
  </aside>;
}

function Entry({ e }: { e: TimelineEntry }) {
  const url = `${PAGE_URL}#${e.id}`;
  const gap = GAP_BEFORE[e.id];
  const related = e.related ?? (e.id === LATEST_RELEASES[0].entry?.id
    ? { href: "/llm-api-pricing", label: "Compare API prices" }
    : e.id === LATEST_RELEASES[1].entry?.id
      ? { href: "/claude-code-commands", label: "Look up Claude Code commands" }
      : undefined);
  const post = RELEASE_POSTS[e.id];
  const xLink = releaseXLink(e);
  const type = e.channel ?? e.kind;
  const Icon = { model: Orbit, milestone: Flag, product: PanelsTopLeft, code: SquareTerminal, api: Braces }[type];
  const label = e.family ? FAMILY_LABELS[e.family] : e.channel ? GROUP_LABELS[e.channel] : e.kind === "product" ? "Apps" : "Milestone";
  return (
    <li id={e.id} data-groups={entryGroups(e).join(" ")} className={styles.entry} data-type={type}>
      <div className={styles.date}>
        <time dateTime={e.date} title={formatDate(e.date)}>{formatDate(e.date, {month: "short", day: "numeric"})}</time>
        <span>{label}</span>
      </div>
      <span className={styles.marker} aria-hidden><Icon size={15} strokeWidth={1.8} /></span>
      <div className={styles.body}>
        <div className={styles.summary}>
          <h3><a href={`#${e.id}`}>{e.title}</a></h3>
          {e.current && <span className={styles.current}>Current</span>}
          {e.restricted && <span className={styles.restricted}>Restricted access</span>}
          <p>{e.description}</p>
          {(e.modelId || e.context || gap !== undefined) && (
            <div className={styles.specs}>
              {e.modelId && <code>{e.modelId}</code>}
              {e.context && <span>{e.context} context</span>}
              {gap !== undefined && <span>{gap} day{gap === 1 ? "" : "s"} since previous release</span>}
            </div>
          )}
          <div className={styles.actions}>
            <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer" title={e.sourceLabel}>
              Source <ArrowUpRight size={13} aria-hidden />
            </a>
            <a href={xLink.href} target="_blank" rel="noopener noreferrer"
              aria-label={`${xLink.label} for ${e.title}`} title={xLink.description}>
              {xLink.label} <ArrowUpRight size={13} aria-hidden />
            </a>
            {related && <ReleaseLink entryId={e.id} href={related.href}>{related.label}</ReleaseLink>}
            <CopyLinkButton url={url} compact />
            <a href={shareX(entryShareText(e), url)} target="_blank" rel="noopener noreferrer" aria-label={`Share ${e.title} on X`} title="Share on X">
              <Share2 size={13} aria-hidden />
            </a>
          </div>
        </div>
        {post && <XPostPreview post={post} releaseTitle={e.title} />}
      </div>
    </li>
  );
}

function jsonLd() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Claude release timeline",
      description: DESCRIPTION,
      url: PAGE_URL,
      dateModified: TIMELINE_MODIFIED,
      numberOfItems: ENTRIES.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: NEWEST.map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${PAGE_URL}#${e.id}`,
        item: {
          "@type": e.kind === "model" ? "SoftwareApplication" : "Thing",
          name: e.title,
          description: e.description,
          ...(e.kind === "model" ? { applicationCategory: "AI model", datePublished: e.date, author: { "@type": "Organization", name: "Anthropic" } } : {}),
          sameAs: e.sourceUrl,
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Claude release timeline", item: PAGE_URL },
      ],
    },
  ];
  return ldJson(data);
}


function Milestone({ id }: { id: string }) {
  const entry = ENTRIES.find(item => item.id === id);
  if (!entry) return null;
  return <a href={`#${entry.id}`} className="text-foreground underline decoration-current/40 underline-offset-4 hover:text-primary">
    <time dateTime={entry.date}>{formatDate(entry.date, { month: "long", day: "numeric", year: "numeric" })}</time>
  </a>;
}

export default function TimelinePage() {
  const citation = `Claude AI Directory, "Claude Release Timeline", updated ${formatDate(LAST_UPDATED, { month: "long", day: "numeric", year: "numeric" })}. ${PAGE_URL}`;
  const options = tabs.map(([value, label]) => ({
    value, label, count: value === "all" ? ENTRIES.length : ENTRIES.filter(e => entryGroups(e).includes(value)).length,
  }));
  const familyOptions = families.map(value => ({ value, label: GROUP_LABELS[value] }));
  const xCount = options.find(option => option.value === "x")!.count;
  return (
    <ResourceFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <main className={styles.page}>
        {!directoryLayoutEnabled && <PageBreadcrumb items={[{ label: "Claude release timeline" }]} />}
        <header className={styles.hero}>
          <div>
            <h1><span>Claude</span> release timeline</h1>
            <dl className={styles.dates}>
              <div><dt>First Claude release</dt><dd><Milestone id="claude-1" /></dd></div>
              <div><dt>Claude Code research preview</dt><dd><Milestone id="claude-code-preview" /></dd></div>
              <div><dt>Claude Code general availability</dt><dd><Milestone id="claude-code-ga" /></dd></div>
            </dl>
            <div className={styles.meta}>
              <span>Reviewed <time dateTime={LAST_UPDATED}>{formatDate(LAST_UPDATED)}</time></span>
              <a href="#release-history">Model chart</a>
              <TimelineActions stats={<Statistics />} sharing={<ShareBar />} />
            </div>
          </div>
          <nav className={styles.latest} aria-label="Latest releases by category">
            <h2>Latest Claude releases</h2>
            {LATEST_RELEASES.map(({label, entry}) => entry && (
              <a href={`#${entry.id}`} key={label}>
                <span>{label}</span>
                <strong>{entry.shortTitle ?? entry.title}</strong>
                <time dateTime={entry.date}>{formatDate(entry.date, { month: "short", day: "numeric" })}</time>
                <ArrowDownRight size={14} aria-hidden />
              </a>
            ))}
          </nav>
        </header>

        <FilterBar targetId="timeline" options={options} families={familyOptions} years={YEARS} />
        <div className={styles.layout}>
          <div className={styles.timeline} id="timeline" data-filter="all">
            {YEARS.map((year) => (
              <section key={year} data-year={year} aria-labelledby={`y${year}`}>
                <h2 id={`y${year}`}>{year}</h2>
                <ol>
                  {NEWEST.filter(e => yearOf(e.date) === year).map(e => <Entry key={e.id} e={e} />)}
                </ol>
              </section>
            ))}
          </div>
          <Sidebar />
        </div>
        <footer className={styles.footer}>
          <section id="release-history" aria-label="Model release history" className={styles.chart}><ReleaseChart /></section>
          <h2>About this timeline</h2>
          <p>Dates follow official announcements and changelogs. <a href="#x-posts">{xCount} releases have a matching post on X</a>. Other releases link to a search for the announcement. Claude AI Directory is an independent community site.</p>
          <div className={styles.actions}>
            <CopyLinkButton url={citation} label="Copy citation" />
            <a href={`mailto:${CORRECTIONS_EMAIL}?subject=${enc("Claude timeline correction")}`}>Suggest a correction <ArrowUpRight size={13} aria-hidden /></a>
          </div>
        </footer>
      </main>
    </ResourceFrame>
  );
}
