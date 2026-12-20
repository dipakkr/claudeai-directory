import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DirectoryHero, { TaskLinks, type TaskSlide } from "@/components/directory/DirectoryHero";
import heroStyles from "@/components/directory/directory-hero.module.css";
import type { DirectoryItem } from "@/lib/directory";
import PromoteMcp from "./PromoteMcp";
import styles from "./mcp.module.css";

// Editorial selections link to the live catalog. They never alter directory rankings.
const picks = [
  { slug: "github", task: "Review pull requests", prompt: "Which pull requests need my review?" },
  { slug: "figma", task: "Turn designs into code", prompt: "Turn this frame into a React component." },
  { slug: "supabase", task: "Query a database", prompt: "Which tables reference my users table?" },
] as const;

export default function McpShowcase({ items }: { items: DirectoryItem[] }) {
  const slides: TaskSlide[] = picks.flatMap(({ slug, task, prompt }) => {
    const server = items.find((item) => item.key === `mcp:${slug}`);
    if (!server?.iconUrl) return [];
    return [{
      task: task.toLowerCase(),
      title: `${server.name} · ${task}`,
      href: server.href,
      visual: (
        <div className={`${styles.cover} ${styles[slug]}`}>
          <div className={styles.connection} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- existing local Claude mark */}
            <div className={styles.claude}><img src="/studio/hosts/claude-color.svg" width={52} height={52} alt="" /></div>
            <svg viewBox="0 0 136 64" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M0 32 C36 32 31 8 68 8 S100 32 136 32 M0 32 C36 32 31 56 68 56 S100 32 136 32" opacity=".38" />
              <path d="M0 32 H136" strokeDasharray="3 4" />
              <circle cx="68" cy="32" r="6" fill="currentColor" stroke="none" />
              <circle cx="68" cy="32" r="12" opacity=".42" />
            </svg>
            <div className={styles.badge}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local catalog mark */}
              <img src={server.iconUrl} width={72} height={72} alt="" />
            </div>
          </div>
          <span>“{prompt}”</span>
        </div>
      ),
    }];
  });

  return (
    <DirectoryHero
      section="mcp"
      label="MCP servers"
      title={<>Connect Claude<br />to your <span>tools.</span></>}
      description={<>
        {slides.length > 0 && <>Use Claude to <TaskLinks slides={slides} />. </>}
        Open a server to see its setup guide.
      </>}
      actions={<>
        <Link className={heroStyles.primary} href="/submit?type=mcp">
          Submit a server <ArrowRight size={15} aria-hidden />
        </Link>
        {items.length > 0 && (
          <PromoteMcp servers={items.map(({ name, href, iconUrl }) => ({ name, href, iconUrl })).sort((a, b) => a.name.localeCompare(b.name, "en"))} />
        )}
      </>}
      slides={slides}
    />
  );
}
