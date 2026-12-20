"use client";

import Link from "next/link";
import { createContext, useContext, useDeferredValue, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, Film, ImageIcon,
  PanelsTopLeft, Presentation, Rocket, Store, UserRound,
} from "lucide-react";
import type { StudioMedia } from "@/data/studio/media-types";
import type { HomeCollectionCard } from "@/data/home-skills";
import MarketplaceSkillCard from "@/app/studio/MarketplaceSkillCard";
import MediaPreviewLink from "@/app/studio/MediaPreviewLink";
import { skillPriceLabel, useSkillPrices } from "@/app/studio/useSkillPrices";
import styles from "./directory-home.module.css";

export function MoreResources({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  return <>
    <div id={id} ref={panel} hidden={!expanded} className={styles.extraResources}>
      {expanded && children}
    </div>
    <button type="button" aria-expanded={expanded} aria-controls={id} className={styles.expandResources}
      onClick={event => {
        const keyboard = event.detail === 0;
        setExpanded(!expanded);
        if (!expanded && keyboard) requestAnimationFrame(() => panel.current?.querySelector("a")?.focus());
      }}>
      {expanded ? "Show fewer" : "Show more"}<span className="sr-only"> {label}</span>
      <ChevronDown size={15} aria-hidden />
    </button>
  </>;
}

export function OutputGrid({ count, children }: { count: number; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  return <section aria-labelledby="output-heading">
    <div className={styles.heading}>
      <h2 id="output-heading">Browse skills by output</h2>
      <button type="button" aria-expanded={expanded} aria-controls="home-outputs" className={styles.more}
        onClick={() => setExpanded(!expanded)}>
        {expanded ? "Show fewer" : `All ${count} formats`} <ChevronDown size={14} aria-hidden />
      </button>
    </div>
    <div id="home-outputs" className={styles.outputs} data-expanded={expanded}>{children}</div>
  </section>;
}

type Skill = {
  slug: string;
  name: string;
  href: string;
  format: string;
  asset: StudioMedia;
  motion?: StudioMedia;
};

const PriceLabel = createContext<ReturnType<typeof useSkillPrices>>(() => "");

export function HomeBody({ children }: { children: ReactNode }) {
  // Homepage skill previews share one price request.
  const priceLabel = useSkillPrices();
  return <PriceLabel.Provider value={priceLabel}>
    <div className={styles.body}>{children}</div>
  </PriceLabel.Provider>;
}

// The same card component and shared two-decoder preview budget as /skills.
export function CategoryCards({ items, preserveLayout = false }: { items: HomeCollectionCard[]; preserveLayout?: boolean }) {
  const priceLabel = useDeferredValue(useContext(PriceLabel), skillPriceLabel);
  return <div className={`${styles.featuredGrid} ${preserveLayout ? "" : styles.fourColumns}`} data-count={items.length}>
    {items.map(item => <MarketplaceSkillCard key={item.id} item={item}
      price={"template" in item ? undefined : priceLabel(item.slug)} paidBadge />)}
  </div>;
}

export function SkillCards({ items }: { items: Skill[] }) {
  // A streamed row can arrive after the shared request has already returned.
  const priceLabel = useDeferredValue(useContext(PriceLabel), skillPriceLabel);
  return <div className={styles.cards}>
    {items.map(({ slug, href, name, format, asset, motion }) => {
      const FormatIcon = motion ? Film : format === "Slides" ? Presentation : format === "Images" ? ImageIcon : PanelsTopLeft;
      return <article key={slug}>
        <MediaPreviewLink className={styles.cover} {...{ asset, motion, href, name }} />
        <h3><Link href={href} prefetch={false}>{name}</Link><ArrowUpRight size={14} aria-hidden /></h3>
        <div className={styles.meta}><FormatIcon size={13} aria-hidden />{format}<span>{priceLabel(slug)}</span></div>
      </article>;
    })}
  </div>;
}

const guides = [
  {
    name: "Launch a SaaS product", icon: Rocket,
    steps: [
      ["Choose a visual style", "Linear design system", "/web-design-systems/linear"],
      ["Build your landing page", "Product Launch Site", "/skills/product-launch-site"],
      ["Write your pitch deck", "Editable PowerPoint", "/explore/investor-pitch-deck-01"],
      ["Make a launch video", "Cinematic Launch", "/skills/motion-cinematic-launch"],
      ["Share your product", "Submit a launch", "/launches/submit"],
    ],
  },
  {
    name: "Build a personal brand", icon: UserRound,
    steps: [
      ["Create your profile image", "Editorial Portrait", "/skills/editorial-portrait"],
      ["Design your personal site", "Notion design system", "/web-design-systems/notion"],
      ["Make a social preview", "OG image example", "/explore/luminous-gradient-og-02"],
      ["Share an insight", "LinkedIn Insight Card", "/skills/linkedin-insight-card"],
      ["Design a post cover", "LinkedIn Document Cover", "/skills/linkedin-document-cover"],
    ],
  },
  {
    name: "Open an online store", icon: Store,
    steps: [
      ["Plan your storefront", "Editorial Storefront", "/skills/editorial-storefront"],
      ["Create a collection banner", "Shopify Collection Banner", "/skills/shopify-collection-banner"],
      ["Style a product photograph", "Product image example", "/explore/shopify-product-hero-01"],
      ["Explain product features", "Feature diagram example", "/explore/product-feature-callouts-01"],
      ["Promote your first sale", "Seasonal Sale Campaign", "/skills/seasonal-sale-campaign"],
    ],
  },
] as const;

export function ProjectGuides() {
  const [active, setActive] = useState(0);
  const guide = guides[active];
  return <section aria-labelledby="projects-heading">
    <div className={styles.heading}><h2 id="projects-heading">Build a complete project</h2></div>
    <div className={styles.projects}>
      <div className={styles.choices} role="group" aria-label="Choose a project">
        {guides.map(({ name, icon: Icon }, i) => (
          <button type="button" key={name} aria-pressed={i === active} aria-controls="project-steps" onClick={() => setActive(i)}>
            <Icon size={17} aria-hidden />{name}<ChevronRight size={15} aria-hidden />
          </button>
        ))}
      </div>
      <ol id="project-steps" aria-label={guide.name} aria-live="polite" aria-atomic="true">
        {guide.steps.map(([task, tool, href], index) => (
          <li key={task}>
            <Link prefetch={false} href={href}>
              <span className={styles.number} aria-hidden>{String(index + 1).padStart(2, "0")}</span>
              <span>{task}</span><span className={styles.resource}>{tool}</span>
              <ArrowRight size={14} aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  </section>;
}
