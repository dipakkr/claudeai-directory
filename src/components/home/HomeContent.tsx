import Link from "next/link";
import { ArrowRight, BookOpen, Bot, Server, Sparkles } from "lucide-react";
import RecentlyViewed from "@/components/directory/RecentlyViewed";
import HomeSponsorSlot from "@/components/directory/HomeSponsorSlot";
import HomeSkillRows from "@/components/skills/HomeSkillRows";
import hero from "./home-hero.module.css";
import { HeroJoin } from "./HeroActions";
import HeroShowcase from "./HeroShowcase";
import type { PublicProfile } from "@/types";

interface HomeContentProps {
  directoryCounts: { skill: number; mcp: number; agent: number };
  members: PublicProfile[];
}

const BROWSE = [
  {
    type: "skill" as const,
    href: "/skills",
    title: "Claude Skills",
    body: "Folders of instructions and scripts that teach Claude a specific job.",
    Icon: Sparkles,
  },
  {
    type: "mcp" as const,
    href: "/mcp",
    title: "MCP Servers",
    body: "Connect Claude Code to your tools, data and services.",
    Icon: Server,
  },
  {
    type: "agent" as const,
    href: "/agents",
    title: "Claude Agents",
    body: "Specialized subagents for reviewing, testing, debugging and more.",
    Icon: Bot,
  },
];

export default function HomeContent({ directoryCounts, members }: HomeContentProps) {
  return (
    <>
      <section className={hero.hero} aria-labelledby="home-heading">
        <div className={hero.copy}>
        <h1 id="home-heading">
          Discover Agent Skills<br />&amp; MCP for <em>Claude</em>
        </h1>
        <p className={hero.description}>
          Turn your next idea into images, videos, presentations, and more.
          Find a skill, bring your brief, and make it yours.
        </p>
        <div className={hero.actions}>
          <Link href="/skills" className={hero.primary}>Explore skills <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link href="/mcp" className={hero.secondary}>Explore MCP servers <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
        <HeroJoin members={members} />
        </div>
        <HeroShowcase />
      </section>

      <HomeSponsorSlot className={hero.sponsors} />

      <HomeSkillRows />

      <section className={`${hero.section} ${hero.guides}`} aria-labelledby="home-guides-title">
        <div className={hero.sectionHeading}>
          <div><p className={hero.eyebrow}>Learn to put skills to work</p><h2 id="home-guides-title">A little guidance. A lot more possible.</h2><p>Get comfortable with Claude, write clearer instructions, and learn from real workflows.</p></div>
          <Link href="/guides">All guides <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
        <div className={hero.guideCards}>
          {[
            { slug: "getting-started-with-claude", label: "Start here", title: "Getting Started with Claude", description: "Learn the basics, set up the API, and build your first integration." },
            { slug: "claude-prompting-masterclass-101", label: "Better instructions", title: "Claude Prompting Masterclass", description: "Give Claude clearer context and instructions for more useful results." },
            { slug: "how-anthropic-teams-use-claude-code", label: "Real workflows", title: "How Anthropic Teams Use Claude Code", description: "Explore practical workflows across engineering, design and marketing." },
          ].map(guide => <Link key={guide.slug} href={`/guides/${guide.slug}`} className={hero.guideCard}>
            <span className={hero.guideLabel}><BookOpen size={15} aria-hidden="true" />{guide.label}</span>
            <h3>{guide.title}</h3><p>{guide.description}</p>
            <span className={hero.guideCta}>Read the guide <ArrowRight size={14} aria-hidden="true" /></span>
          </Link>)}
        </div>
      </section>

      <section className={`${hero.section} mt-10`}>
        <RecentlyViewed />
      </section>

      <section className={hero.section}>
        <div className={hero.browse}>
          <div className={hero.sectionHeading}><div><p className={hero.eyebrow}>Build your toolkit</p><h2>Make Claude your own.</h2></div></div>
          <div className={hero.browseCards}>
            {BROWSE.map(({ type, href, title, body, Icon }) => (
              <Link key={type} href={href} className={hero.browseCard}>
                <span className={hero.browseTop}><Icon size={19} /><span>{directoryCounts[type]} resources</span></span>
                <h3>{title}</h3><p>{body}</p>
                <span className={hero.browseCta}>Explore {type === "mcp" ? "MCP servers" : `${type}s`} <ArrowRight size={14} /></span>
              </Link>
            ))}
          </div>
        </div>
        <div className={hero.creator}>
          <div><h2>Your next launch belongs here.</h2><p>Built a skill, MCP server or agent? Share it with people looking for their next Claude capability.</p></div>
          <Link href="/submit">Share your creation <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
      </section>

    </>
  );
}
