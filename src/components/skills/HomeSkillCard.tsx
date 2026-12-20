import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { type evaluatedSkills, mediaAsset, mediaImage } from "@/data/studio/catalog";
import MediaPreviewLink from "@/app/studio/MediaPreviewLink";
import styles from "./packs.module.css";

export default function HomeSkillCard({ skill }: { skill: typeof evaluatedSkills[number] }) {
  const href = `/skills/${skill.slug}`;
  const name = skill.name.replace(/^Motion · /, "");
  return <article className={`${styles.card} ${styles.singleCard}`}>
    {skill.type === "Video" && skill.motion ? <div className={`${styles.cover} ${styles.videoCover}`}>
      <MediaPreviewLink className={styles.videoSurface} href={href} name={name} asset={mediaAsset(skill.assets[0])} motion={mediaAsset(skill.motion)} />
      <span>Video skill</span>
    </div> : <Link href={href} className={styles.cover} tabIndex={-1} aria-hidden="true">
      <Image src={mediaImage(mediaAsset(skill.assets[0])).url} alt="" fill sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 360px" />
      <span>{skill.type === "Slides" ? "Presentation skill" : "Image skill"}</span>
    </Link>}
    <div className={styles.cardBody}>
      <h3><Link href={href}>{name}</Link></h3>
      <p className={styles.skillDescription}>{skill.description}</p>
      <div className={styles.skillActions}>
        <Link href={href} className={styles.exploreSkill} aria-label={`Explore ${name} skill`}>Explore this skill <ArrowUpRight size={13} aria-hidden="true" /></Link>
        <Link href={`${href}#download`} className={`${styles.cardLink} ${styles.downloadSkill}`} aria-label={`Download ${name} skill`} title="View purchase and download options">Download this skill <Download size={14} aria-hidden="true" /></Link>
      </div>
    </div>
  </article>;
}
