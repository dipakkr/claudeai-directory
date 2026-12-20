"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Film, Image, Presentation } from "lucide-react";
import styles from "./packs.module.css";

type Category = { id: string; label: string; title: string; description: string; count: number; output: string; cards: ReactNode };
const icons = [Image, Film, Presentation];

export default function SkillCategoryBrowser({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState(categories[0].id);
  const selected = categories.find(category => category.id === active)!;
  return <section className={styles.collections} aria-labelledby="skill-categories-title">
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Reusable agent skills</p><h2 id="skill-categories-title">Power your agents with the right skills.</h2><p>Preview real outputs, download a skill, and give your agent a new capability.</p></div></div>
    <div className={styles.categoryLayout}>
      <nav className={styles.categoryNav} aria-label="Skill categories">
        <p className={styles.eyebrow}>Browse categories</p>
        {categories.map((category, index) => {
          const Icon = icons[index];
          return <button key={category.id} type="button" aria-pressed={active === category.id} aria-controls="skill-category-results" onClick={() => setActive(category.id)}><Icon size={17} aria-hidden="true" /><span>{category.label}</span><span className={styles.categoryCount}>{category.count}</span></button>;
        })}
        <p className={styles.categoryHint}>Each skill includes reusable instructions and supporting files. Make the examples your own.</p>
        <Link href="/skills">Browse all skills <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </nav>
      <div id="skill-category-results" className={styles.categoryResults}>
        <div className={styles.categoryHeader}><div><h3>{selected.title}</h3><p>{selected.description}</p></div><Link href={`/skills?output=${selected.output}`}>View all <ArrowUpRight size={14} aria-hidden="true" /></Link></div>
        <div className={styles.categoryCards} key={selected.id}>{selected.cards}</div>
        <p className={styles.categoryFootnote}>Paid skills · Download after purchase · Reuse with your own brief</p>
      </div>
    </div>
  </section>;
}
