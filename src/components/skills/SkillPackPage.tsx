import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { findSkillPack } from "@/data/studio/packs";
import { mediaAsset, mediaImage } from "@/data/studio/catalog";
import downloads from "@/data/studio/pack-downloads.json";
import SkillDownloadActions from "@/app/studio/SkillDownloadActions";
import styles from "./packs.module.css";

export default function SkillPackPage({ slug, checkoutCancelled }: { slug: string; checkoutCancelled: boolean }) {
  const pack = findSkillPack(slug);
  const download = downloads.find(item => item.slug === slug);
  if (!pack || !download) notFound();
  return <main className={styles.page}>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/skills">Skills</Link><span>/</span><Link href="/skills/packs">Packs</Link><span>/</span><span>{pack.name}</span></nav>
    <header className={styles.intro}><p className={styles.eyebrow}>{pack.category}</p><h1>{pack.name}</h1><p>{pack.description}</p></header>
    <div className={styles.offerGrid}>
      <div>
        <h2 id="included" className={styles.contentsHeading}>{pack.skills.length} skills. Here is what you can make.</h2>
        <div className={styles.included} id="outputs">{pack.included.map(skill => {
          const poster = mediaImage(mediaAsset(skill.assets[0]));
          return <Link className={styles.skill} href={`/skills/${skill.slug}`} key={skill.slug}><div className={styles.cover}><Image src={poster.url} alt={`${skill.name} worked example`} fill sizes="(max-width: 700px) 45vw, 290px" /></div><h3>{skill.name}<ArrowUpRight size={14} aria-hidden="true" /></h3></Link>;
        })}</div>
        <section className={styles.details}><h2>What arrives in your download</h2><p>One ZIP containing the {pack.skills.length} listed skills, their existing supporting files and worked examples, and a pack README to help you choose where to start. Each skill keeps its own setup instructions and credits.</p></section>
        <section className={styles.details}><h2>Make it your own</h2><ol><li>Extract the pack and open the folder in your agent.</li><li>Ask it to read the README and choose a skill for your brief.</li><li>Review dependencies, supply your assets and generate a first output.</li><li>Check the result and refine it for your project.</li></ol></section>
        <section className={styles.details}><h2>Before you buy</h2><p>{pack.requirements}</p><p className={styles.note}>{pack.limits}</p></section>
        <section className={styles.details}><h2>Questions about the pack</h2>
          <details><summary>Does this unlock the individual skill listings?</summary><p>Your purchase unlocks the complete pack ZIP in your library. All listed skills are inside that download. Individual skill listings remain separate purchases; you do not need to buy them to use the copies in your pack.</p></details>
          <details><summary>Is this a subscription?</summary><p>No. This is a one-time purchase of the listed pack. Future skills, model subscriptions, API usage and custom production services are not included.</p></details>
          <details><summary>Can I use a different brief?</summary><p>Yes. Give your agent your own brief and assets. Each skill explains its supported choices and limitations. Examples show what was tested, not a promise that every new output will match them.</p></details>
        </section>
      </div>
      <aside className={styles.offer} aria-label="Get this skill pack"><SkillDownloadActions slug={pack.slug} name={pack.name} archive={download} exampleCount={0} kind="pack" includedCount={pack.skills.length} plannedAmount={pack.amount} checkoutCancelled={checkoutCancelled} /><p className={styles.note}>One pack download. Exact contents shown on this page. External generation costs are separate.</p></aside>
    </div>
    <p className={styles.allPacks}><Link href="/skills/packs">Explore all skill packs <ArrowUpRight size={14} className="inline" aria-hidden="true" /></Link></p>
  </main>;
}
