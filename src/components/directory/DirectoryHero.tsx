import type { ReactNode } from "react";
import Link from "next/link";
import { heroSponsors, type HeroSection } from "@/data/hero-sponsors";
import { hostIcons, skillHosts, type SkillHost } from "@/data/studio/runtime";
import HeroSpotlight from "./HeroSpotlight";
import styles from "./directory-hero.module.css";

export type HeroSlide = {
  title: string;
  href: string;
  image?: string;
  visual?: ReactNode;
};

export type TaskSlide = HeroSlide & { task: string };

export function TaskLinks({ slides }: { slides: TaskSlide[] }) {
  return slides.map(({ task, href }, index) => (
    <span key={href}>
      {index > 0 && (index === slides.length - 1 ? " or " : ", ")}
      <Link prefetch={false} href={href}>{task}</Link>
    </span>
  ));
}

type Props = {
  section: HeroSection;
  label: string;
  title: ReactNode;
  description: ReactNode;
  actions: ReactNode;
  slides?: HeroSlide[];
  children?: ReactNode;
};

export function AgentLogos({ hosts = ["claude", "cursor", "codex"] }: { hosts?: SkillHost[] }) {
  return <ul className={styles.agents} aria-label="Works with">
    {hosts.map(host => (
      <li key={host} data-host={host} title={skillHosts[host].name}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local SVG marks */}
        <img src={hostIcons[host]} width="17" height="17" alt="" />{skillHosts[host].name}
      </li>
    ))}
  </ul>;
}

export default function DirectoryHero({ section, label, title, description, actions, slides = [], children }: Props) {
  const sponsor = section === "explore" ? undefined : heroSponsors[section];
  return (
    <header className={styles.intro} data-hero={section}>
      <div className={styles.copy}>
        <div className={styles.kicker}>{label}</div>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className={styles.hosts}>{actions}</div>
      </div>
      {children ?? <HeroSpotlight integrated={section === "mcp" || section === "explore"} label={label} slides={slides} sponsor={sponsor} />}
    </header>
  );
}
