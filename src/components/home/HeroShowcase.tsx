import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { evaluatedSkills, mediaAsset } from "@/data/studio/catalog";
import styles from "./hero-showcase.module.css";

const examples = [
  { slug: "editorial-illustration", label: "Illustrate an idea", category: "Images", placement: "illustration" },
  { slug: "glass-product-deck", label: "Present your next big thing", category: "Presentations", placement: "deck" },
  { slug: "brand-mascot", label: "Meet your brand mascot", category: "Characters", placement: "mascot" },
] as const;

export default function HeroShowcase() {
  return (
    <div className={styles.showcase} role="group" aria-label="Explore examples made with skills">
      <div className={styles.canvas}>
        <span className={styles.note} aria-hidden="true">A brief becomes…</span>
        {examples.map(({ slug, label, category, placement }) => {
          const skill = evaluatedSkills.find(item => item.slug === slug);
          if (!skill) return null;
          const asset = mediaAsset(skill.assets[0]);
          const poster = asset.files.find(file => file.mime === "image/webp" && file.width === 480);
          if (!poster) return null;
          return (
            <Link key={slug} href={`/skills/${slug}`} className={`${styles.card} ${styles[placement]}`} aria-label={`${label} — explore ${skill.name}`}>
              <div className={styles.art}>
                <Image src={poster.url} alt={asset.alt} width={poster.width} height={poster.height} unoptimized />
                <span className={styles.category}>{category}</span>
              </div>
              <span className={styles.caption}>{label}<ArrowUpRight size={14} aria-hidden="true" /></span>
            </Link>
          );
        })}
        <span className={styles.footnote}>Real outputs. Your own starting point.</span>
      </div>
    </div>
  );
}
