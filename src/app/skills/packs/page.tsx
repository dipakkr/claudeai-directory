import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import { PackCards } from "@/components/skills/SkillPacks";
import styles from "@/components/skills/packs.module.css";
import { shareMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Skill packs for product visuals, presentations and motion",
  description: "Explore focused Claude Directory skill packs. See real examples, exact contents, setup requirements and one-time purchase options.",
  alternates: { canonical: "/skills/packs" },
  ...shareMetadata("/skills/packs", "Skill packs", "Explore Claude skill packs for product visuals, presentations and motion."),
};

export default function PacksPage() {
  return <><Header /><main className={styles.page}>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/skills">Skills</Link><span>/</span><span>Packs</span></nav>
    <header className={styles.intro}><p className={styles.eyebrow}>Claude Directory skill packs</p><h1>Choose the project.<br />Get the skills for it.</h1><p>Focused collections of reusable skills, with worked examples and setup instructions. Each pack comes as one download for use in your own agent.</p></header>
    <PackCards />
    <section className={styles.details}><h2>From pack to first output</h2><ol><li>Explore the actual examples and check the requirements.</li><li>When checkout is available, purchase a pack and download it from your library.</li><li>Extract the ZIP, open its README with your agent, and bring your own brief.</li></ol><p className={styles.note}>Agent subscriptions, model usage and external services are separate. Each pack lists its included skills; future catalogue additions are not included.</p></section>
  </main></>;
}
