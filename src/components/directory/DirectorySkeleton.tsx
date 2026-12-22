import heroStyles from "./directory-hero.module.css";
import type { HeroSection } from "@/data/hero-sponsors";
import membersStyles from "@/app/members/members.module.css";
import promotionStyles from "@/app/mcp/promotion-strip.module.css";
import galleryStyles from "@/app/explore/builder.module.css";
import feedStyles from "@/app/feed/feed-preview.module.css";
import skillStyles from "@/app/studio/catalog-preview.module.css";
import { MEMBER_PREVIEW_LIMIT } from "@/hooks/use-members";
import indexStyles from "./directory-index.module.css";
import styles from "./directory-skeleton.module.css";

function Block({
  width,
  height = 10,
  className = "",
}: {
  width?: number | string;
  height?: number | string;
  className?: string;
}) {
  return <span className={`${styles.block} ${className}`} style={{ width, height }} />;
}

function Heading({ action = false }: { action?: boolean }) {
  return (
    <div className={indexStyles.heading}>
      <div className={styles.headingCopy}>
        <Block width="min(62%, 216px)" height={31} />
        <Block width="min(96%, 405px)" className={styles.description} />
      </div>
      {action && <Block width={112} height={34} />}
    </div>
  );
}

function Hero({ section }: { section: HeroSection }) {
  if (section === "launches") {
    return (
      <div className={heroStyles.intro} data-hero={section}>
        <div className={heroStyles.copy}>
          <Block className={heroStyles.kicker} width={68} height={17} />
          <Block className={styles.launchTitle} width="62%" />
          <Block width={288} height={15} />
          <div className={heroStyles.hosts}>
            <Block width={100} height={16} />
          </div>
        </div>
        <div className={styles.podium}>
          {[66, 86, 61].map(height => <Block key={height} width="32%" height={height + "%"} />)}
        </div>
      </div>
    );
  }
  return (
    <div className={heroStyles.intro} data-hero={section}>
      <div className={`${heroStyles.copy} ${styles.galleryCopy}`}>
        <Block width={113} height={20} />
        <div className={styles.galleryTitle}>
          <span className={`${styles.block} ${styles.titleLine}`} />
          <span className={`${styles.block} ${styles.titleLine}`} />
        </div>
        <div className={styles.galleryDescription}>
          <Block />
          <Block width="82%" />
        </div>
        <div className={`${heroStyles.hosts} ${styles.galleryActions}`}>
          {section !== "skills" && <Block width={150} height={36} />}
          {section === "skills" || section === "explore" ? (
            <ul className={`${heroStyles.agents} ${styles.hostIcons}`}>
              {[91, 62, 68].map((width) => <li key={width}><Block width={width} height={17} /></li>)}
            </ul>
          ) : <Block width={126} height={36} />}
        </div>
      </div>
      <div className={heroStyles.spotlight}>
        <div className={heroStyles.feature}>
          <div className={`${heroStyles.demo} ${styles.block}`} />
          <div className={`${heroStyles.caption} ${styles.galleryCaption}`}>
            <Block width="45%" height={12} />
            <div className={heroStyles.controls}>
              <Block width={28} height={27} />
              <Block width={28} height={27} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Gallery() {
  return (
    <div className={galleryStyles.container}>
      <Hero section="explore" />
      <GalleryResults />
    </div>
  );
}

function GalleryResults() {
  return (
    <div className={galleryStyles.results}>
      <div className={galleryStyles.toolbar}>
        <div className={`${galleryStyles.tabs} ${styles.galleryTabs}`}>
          {[99, 89, 52].map((width) => <Block key={width} width={width} height={12} />)}
        </div>
        <div className={`${galleryStyles.views} ${styles.galleryViews}`}>
          {[0, 1, 2].map((index) => <Block key={index} width={18} height={18} />)}
        </div>
      </div>
      <div className={galleryStyles.artifactGrid}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className={galleryStyles.artifact}>
            <div className={`${galleryStyles.media} ${styles.block}`} />
            <div className={styles.cardLines}>
              <Block width={index % 2 ? "68%" : "82%"} height={13} />
              <Block width="44%" height={8} />
            </div>
            <Block className={galleryStyles.save} width={15} height={17} />
          </div>
        ))}
      </div>
    </div>
  );
}

function McpStripSkeleton() {
  return (
    <div className={promotionStyles.strip}>
      <div className={promotionStyles.inner}>
        <div className={promotionStyles.list}>
          {Array.from({ length: 5 }, (_, i) => <Block key={i} width="84%" height={34} />)}
        </div>
      </div>
    </div>
  );
}

function Rows({ kind }: { kind?: "mcp" | "launches" }) {
  return (
    <div className={indexStyles.index} data-index={kind} style={kind === "mcp" ? { paddingBlockStart: 0 } : undefined}>
      {!kind && <Heading action />}
      {kind === "launches" && (
        <div className={`${indexStyles.meta} ${styles.galleryTabs}`}>
          <Block width={76} height={14} />
          <Block width={132} height={14} />
        </div>
      )}
      <div className={indexStyles.toolbar}>
        <Block className={styles.search} height={38} />
        <Block width={112} height={38} />
        <Block width={86} height={38} />
      </div>
      <div className={indexStyles.meta}>
        <Block width={65} />
        <Block width={78} />
      </div>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className={styles.row}>
          <Block width={11} />
          <Block width={36} height={36} className={styles.avatar} />
          <div className={styles.rowLines}>
            <Block width={index % 2 ? "min(76%, 252px)" : "min(62%, 174px)"} height={13} />
            <Block width="min(94%, 382px)" />
          </div>
          <Block width={34} height={29} />
        </div>
      ))}
    </div>
  );
}

function Cards({ compact = false }: { compact?: boolean }) {
  return (
    <div className={skillStyles.shell}>
      <div className={skillStyles.catalog}>
        <div className={skillStyles.heading}>
          {compact ? <Block width={150} height={20} /> : (
            <div className={styles.headingCopy}>
              <Block width={86} height={31} />
              <Block width="min(96%, 370px)" className={styles.description} />
            </div>
          )}
          <div className={`${skillStyles.search} ${styles.block}`} />
        </div>
        <div className={skillStyles.formats}>
          {Array.from({ length: 6 }, (_, i) => <div key={i} className={styles.block} />)}
        </div>
        <div className={skillStyles.toolbar}>
          <div className={skillStyles.outputs}>
            <Block width={104} height={34} />
          </div>
          <div className={skillStyles.actions}>
            <Block width={56} height={34} />
            <Block width={65} height={34} />
            <Block width={96} height={34} />
          </div>
        </div>
        <div className={skillStyles.summary}><Block width={112} /></div>
        <div className={skillStyles.grid}>
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className={skillStyles.card}>
              <div className={`${skillStyles.media} ${styles.block}`} />
              <div className={skillStyles.cardMeta}><Block width={52} height={9} /></div>
              <div className={skillStyles.cardTitle}>
                <Block width={index % 2 ? "66%" : "44%"} height={13} />
                <Block width={27} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Article() {
  return (
    <div className={indexStyles.index}>
      <Block className={styles.breadcrumb} width={138} />
      <Heading />
      <div className={styles.article}>
        <div>
          <Block width="min(35%, 198px)" height={16} />
          <div className={`${styles.block} ${styles.articleMedia}`} />
          <div className={styles.bodyLines}>
            <Block />
            <Block width="86%" />
            <Block width="68%" />
          </div>
        </div>
        <div className={styles.panel}>
          <Block width="53%" height={16} />
          <Block width="82%" />
          <Block width="93%" height={38} />
          <Block width="93%" height={38} />
          <Block width="46%" height={34} />
        </div>
      </div>
    </div>
  );
}

function Feed() {
  return (
    <div className={indexStyles.index}>
      <div className={feedStyles.feedLayout}>
        <div className={feedStyles.feedContent}>
          <div className={feedStyles.feedHeader}>
            <Block width={182} height={28} />
            <div className={feedStyles.feedTabs}>
              {[43, 62, 47].map((width) => <Block key={width} width={width} height={44} />)}
            </div>
          </div>
          <div className={feedStyles.posts}>
            <Block width="100%" height={68} />
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className={styles.feedPost}>
                <div className={styles.profileLine}>
                  <Block width={32} height={32} className={styles.avatar} />
                  <div className={styles.rowLines}>
                    <Block width={103} />
                    <Block width={62} height={8} />
                  </div>
                </div>
                <Block width={index % 2 ? "61%" : "76%"} height={15} />
                <Block width="90%" />
                <Block width="64%" />
              </div>
            ))}
          </div>
        </div>
        <div className={`${styles.panel} ${styles.feedAside}`}>
          <Block width={94} height={14} />
          <Block width="92%" />
          <Block width="80%" />
          <Block width="87%" />
        </div>
      </div>
    </div>
  );
}

function Members() {
  return (
    <div className={galleryStyles.container}>
      <div className={membersStyles.welcome}>
        <div className={membersStyles.memberLabel}><Block width={115} height={13} /></div>
        <div className={`${membersStyles.memberHeading} ${styles.memberHeading}`}>
          <Block width="min(92%, 9.5em)" height=".82em" />
        </div>
        <div className={membersStyles.faces}>
          {Array.from({ length: MEMBER_PREVIEW_LIMIT + 1 }, (_, i) => (
            <div key={i} className={`${membersStyles.face} ${membersStyles.facePlaceholder} ${styles.block}`} />
          ))}
        </div>
      </div>
      <MemberResults />
    </div>
  );
}

function MemberResults() {
  return (
    <div className={`${indexStyles.index} ${membersStyles.members}`}>
      <div className={membersStyles.listHeading}><Block width={120} height={19} /><Block width={110} /></div>
      <div className={membersStyles.results}>
        <div className={membersStyles.grid}>
          {Array.from({ length: MEMBER_PREVIEW_LIMIT }, (_, index) => (
            <div key={index} className={membersStyles.tile}>
              <Block width="var(--member-avatar)" height="var(--member-avatar)" className={membersStyles.avatar} />
              <div className={styles.rowLines}>
                <Block width="79%" height={12} />
                <Block width="57%" height={9} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Tool() {
  return (
    <div className={indexStyles.index}>
      <Heading />
      <div className={styles.tool}>
        <div className={styles.panel}>
          <Block width="43%" height={17} />
          <Block width="64%" />
          <Block height={40} />
          <Block width="46%" />
          <Block height={77} />
          <Block width={111} height={35} />
        </div>
        <div className={styles.panel}>
          <Block width="48%" height={17} />
          <Block width="73%" />
          <Block height={130} />
        </div>
      </div>
    </div>
  );
}

const variants = {
  gallery: { Body: Gallery, label: "Loading Explore…" },
  results: { Body: GalleryResults, label: "Loading artifacts…" },
  mcp: { Body: () => <><Hero section="mcp" /><McpStripSkeleton /><Rows kind="mcp" /></>, label: "Loading MCP servers…" },
  launches: { Body: () => <><Hero section="launches" /><Rows kind="launches" /></>, label: "Loading launches…" },
  skills: { Body: () => <><Hero section="skills" /><Cards compact /></>, label: "Loading skills…" },
  rows: { Body: Rows, label: "Loading results…" },
  cards: { Body: Cards, label: "Loading the collection…" },
  article: { Body: Article, label: "Loading the page…" },
  feed: { Body: Feed, label: "Loading posts…" },
  members: { Body: Members, label: "Loading members…" },
  tool: { Body: Tool, label: "Loading the tool…" },
};

export function DirectorySkeleton({ variant = "rows" }: { variant?: keyof typeof variants }) {
  const { Body, label } = variants[variant];
  return (
    <div className={styles.skeleton} data-directory-loading={variant}>
      <span className="sr-only" role="status">{label}</span>
      <div className={styles.placeholders} aria-hidden="true">
        <Body />
      </div>
    </div>
  );
}
