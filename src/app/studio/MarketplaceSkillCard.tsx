"use client";

import Link from "next/link";
import { Box, Film, ImageIcon, Monitor, Presentation, Tag } from "lucide-react";
import { compatibleHosts, hostIcons, skillHosts } from "@/data/studio/runtime";
import { formatLabels } from "@/data/studio/catalog-query";
import type { CatalogCard } from "./useInfiniteCatalog";
import MediaPreviewLink from "./MediaPreviewLink";
import mediaStyles from "./media.module.css";
import styles from "./catalog-preview.module.css";

const outputIcons = { Web: Monitor, Images: ImageIcon, "3D Models": Box, Slides: Presentation, Video: Film };

export type WebsiteTemplatePreview = {
  id: string;
  name: string;
  href: string;
  template: true;
  image: string;
};

export default function MarketplaceSkillCard({ item, price, priority = false, paidBadge = false }: {
  item: CatalogCard | WebsiteTemplatePreview;
  price?: string;
  priority?: boolean;
  paidBadge?: boolean;
}) {
  if ("template" in item) return <article className={styles.card}>
    <div className={styles.thumbnail}>
      <div className={styles.media}>
        <Link href={item.href} prefetch={false} aria-label={`Explore ${item.name}`} className={mediaStyles.previewLink}>
          {/* eslint-disable-next-line @next/next/no-img-element -- reviewed local template screenshot */}
          <img className={styles.templateImage} src={item.image} alt="" width={1100} height={720} loading="lazy" decoding="async" />
          <span className={styles.formatIcon} title="Website template"><Monitor size={13} aria-hidden /></span>
        </Link>
      </div>
      <small className={styles.price}>Template</small>
    </div>
    <div className={styles.cardTitle}>
      <Link prefetch={false} href={item.href} title={item.name}>{item.name}<span className="sr-only"> · Website template</span></Link>
      <span className={styles.templateFile}>SKILL.md</span>
    </div>
  </article>;

  const Icon = outputIcons[item.output] ?? Box;
  const slug = item.href.split("?")[0].split("/").pop() || "";
  const hosts = compatibleHosts(slug);
  const apps = hosts.map(id => skillHosts[id].name).join(", ");
  return <article className={styles.card}>
    <div className={styles.thumbnail}>
      <MediaPreviewLink href={item.href} name={item.name} className={styles.media} asset={item.asset} motion={item.motion} priority={priority}>
        <span className={styles.formatIcon} title={formatLabels[item.format]}><Icon size={13} aria-hidden /></span>
      </MediaPreviewLink>
      {(item.exampleCount ?? 0) > 1 && <span className={styles.exampleCount}>{item.exampleCount} examples</span>}
      {price && <small className={paidBadge && price !== "Preview" ? styles.paidBadge : styles.price}>{price !== "Preview" && <Tag size={12} aria-hidden />} {paidBadge && price !== "Preview" && price !== "Free" && price !== "Paid skill" ? `Paid skill · ${price}` : price}</small>}
    </div>
    <div className={styles.cardTitle}>
      <Link prefetch={false} href={item.href} title={item.name}>{item.name}<span className="sr-only"> · {formatLabels[item.format]}</span></Link>
      <span className={styles.apps} title={apps} role="img" aria-label={apps}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local vector marks */}
        {hosts.map(id => <img key={id} src={hostIcons[id]} alt="" width={17} height={17} />)}
      </span>
    </div>
  </article>;
}
