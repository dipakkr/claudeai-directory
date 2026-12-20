"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Film, ImageIcon, Presentation } from "lucide-react";
import type { StudioMedia } from "@/data/studio/catalog";
import MediaPreviewLink from "@/app/studio/MediaPreviewLink";
import { useSkillPrices } from "@/app/studio/useSkillPrices";
import styles from "./skill-preview-rows.module.css";

type PreviewSkill = { slug: string; name: string; type: string; asset: StudioMedia; motion?: StudioMedia };
type Row = { id: string; title: string; description: string; href: string; skills: PreviewSkill[] };

function SkillRow({ row, priceLabel }: { row: Row; priceLabel: (slug: string) => string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const updateEdges = () => {
    const node = rail.current;
    if (node) setEdges({ start: node.scrollLeft < 2, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 });
  };
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  function scroll(direction: number) {
    const node = rail.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * .85, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <section className={styles.row} aria-labelledby={`${row.id}-skills-heading`}>
    <div className={styles.heading}>
      <div><h2 id={`${row.id}-skills-heading`}>{row.title}</h2><p>{row.description}</p></div>
      <Link href={row.href}>View all skills <ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
    <div className={styles.carousel}>
      <div ref={rail} id={`${row.id}-skill-previews`} className={styles.rail} onScroll={updateEdges}>
        {row.skills.map(skill => {
          const Icon = skill.type === "Video" ? Film : skill.type === "Slides" ? Presentation : ImageIcon;
          const href = `/skills/${skill.slug}`;
          return <article key={skill.slug} className={styles.card}>
            <MediaPreviewLink href={href} name={skill.name} asset={skill.asset} motion={skill.motion} className={styles.preview}>
              <span className={styles.type} title={`${skill.type} skill`}><Icon size={14} aria-hidden="true" /><span className="sr-only">{skill.type} skill</span></span>
              <span className={styles.previewFooter}><span>Explore skill <ArrowUpRight size={12} aria-hidden="true" /></span><span>{priceLabel(skill.slug)}</span></span>
            </MediaPreviewLink>
            <h3><Link href={href} title={skill.name}>{skill.name}</Link></h3>
          </article>;
        })}
      </div>
      <button type="button" className={`${styles.arrow} ${styles.previous}`} onClick={() => scroll(-1)} disabled={edges.start} aria-label={`Previous ${row.title.toLowerCase()}`} aria-controls={`${row.id}-skill-previews`}><ChevronLeft size={20} aria-hidden="true" /></button>
      <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => scroll(1)} disabled={edges.end} aria-label={`Next ${row.title.toLowerCase()}`} aria-controls={`${row.id}-skill-previews`}><ChevronRight size={20} aria-hidden="true" /></button>
    </div>
  </section>;
}

export default function SkillPreviewRows({ rows }: { rows: Row[] }) {
  const priceLabel = useSkillPrices();
  return <div className={styles.sections}>{rows.map(row => <SkillRow key={row.id} row={row} priceLabel={priceLabel} />)}</div>;
}
