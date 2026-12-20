import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { skillPacks } from "@/data/studio/packs";
import { evaluatedSkills, mediaAsset, mediaImage } from "@/data/studio/catalog";
import styles from "./packs.module.css";
import HomeSkillCard from "./HomeSkillCard";

export function PackCards() {
  return <div className={styles.cards}>{skillPacks.map(pack => {
    const poster = mediaImage(mediaAsset(pack.included[0].assets[0]));
    const href = `/skills/${pack.slug}`;
    return <article className={styles.card} key={pack.slug}>
      <Link href={href} className={styles.cover} tabIndex={-1} aria-hidden="true"><Image src={poster.url} alt="" fill sizes="(max-width: 640px) 90vw, 320px" /><span>{pack.skills.length} skills</span></Link>
      <div className={styles.cardBody}><p className={styles.eyebrow}>{pack.category}</p><h3><Link href={href}>{pack.name}</Link></h3><p>{pack.description}</p><Link href={href} className={styles.cardLink}>Explore this pack <ArrowRight size={14} aria-hidden="true" /></Link></div>
    </article>;
  })}</div>;
}

const featuredSlugs = ["shopify-product-hero", "product-launch-deck", "motion-product-demo", "product-feature-callouts"];

export default function SkillPacks() {
  return <section className={styles.homeSection} aria-labelledby="home-skills">
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Downloadable Claude skills</p><h2 id="home-skills">Less setup. More making.</h2><p>Skills are reusable instructions and files for Claude. Preview what they make, then download a skill and use it with your own brief.</p></div><Link href="/skills">Explore all skills <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
    <div className={styles.downloadNote}><Download size={14} aria-hidden="true" />Paid skills. ZIP download and setup instructions unlock after purchase.</div>
    <div className={`${styles.cards} ${styles.fourCards}`}>{featuredSlugs.map(slug => {
      const skill = evaluatedSkills.find(item => item.slug === slug)!;
      return <HomeSkillCard key={slug} skill={skill} />;
    })}</div>
  </section>;
}
