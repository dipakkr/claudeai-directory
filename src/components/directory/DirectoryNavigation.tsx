"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BookOpen, Bot, Box, Boxes, Calculator, CalendarDays, ChartColumn, Compass, Film, House,
  FileCode2, FileText, Image as ImageIcon, Layers, Menu, MessagesSquare, Moon, Newspaper, PanelLeft, PanelsTopLeft, Plug,
  Plus, Presentation, Rocket, Timer, Smartphone, SquareTerminal, Sun, TextQuote, Users, Wallpaper, X,
  Search, Handshake, Megaphone, ChartNoAxesCombined,
} from "lucide-react";
import { SignInButton } from "@/components/auth/SignInDialog";
import { Logo } from "@/components/layout/Logo";
import { UserMenu } from "@/components/layout/Header";
import NotificationBell from "@/components/layout/NotificationBell";
import ReleaseMenu from "@/components/layout/ReleaseMenu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { SkillFormat } from "@/data/studio/catalog-page";
import { topics } from "@/data/claude-for/topics";
import type { ArtifactFormat } from "@/app/explore/artifacts";
import { useAuth } from "@/lib/auth";
import DirectorySearch from "./DirectorySearch";
import GitHubBanner from "@/components/home/GitHubBanner";
import styles from "./directory-shell.module.css";
import { primaryPrefetchRoutes } from "./directory-routes";

const directory = [
  { label: "Home", href: "/", icon: House },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Skills", href: "/skills", icon: Boxes },
  { label: "MCP servers", href: "/mcp", icon: Plug },
  { label: "Launches", href: "/launches", icon: Rocket },
  { label: "Feed", href: "/feed", icon: MessagesSquare },
  { label: "Members", href: "/members", icon: Users },
  { label: "Release timeline", href: "/anthropic-claude-release-timelines", icon: CalendarDays },
  { label: "Open stats", href: "/stats", icon: ChartNoAxesCombined },
];

const topicIcons = { seo: Search, sales: Handshake, marketing: Megaphone };
const useCases = topics.map(({ slug, title }) => ({
  label: title, href: "/claude-for-" + slug, icon: topicIcons[slug],
}));

const resources = [
  { label: "Agents", href: "/agents", icon: Bot },
  { label: "Guides", href: "/guides", icon: BookOpen },
  { label: "Claude Code cheatsheet", href: "/cheatsheet", icon: FileText },
  { label: "Claude Code commands", href: "/claude-code-commands", icon: SquareTerminal },
  { label: "Blog", href: "/blog", icon: Newspaper },
];

const tools = [
  { label: "Claude reset tracker", href: "/claude-reset-tracker", icon: Timer },
  { label: "CLAUDE.md generator", href: "/claude-md-generator", icon: FileCode2 },
  { label: "LLM API pricing", href: "/llm-api-pricing", icon: ChartColumn },
  { label: "Cost calculator", href: "/llm-api-pricing/cost-calculator", icon: Calculator },
  { label: "Prompts", href: "/prompts", icon: TextQuote },
];

const formatIcons = {
  websites: PanelsTopLeft, "web-apps": SquareTerminal, presentations: Presentation, images: ImageIcon,
  "launch-videos": Film, mobile: Smartphone, backgrounds: Wallpaper, "og-images": Layers,
};

const skillIcons = { Video: Film, Websites: PanelsTopLeft, "Web apps": SquareTerminal, Slides: Presentation, Images: ImageIcon, "3D Models": Box };
export type SkillNavigation = Omit<SkillFormat, "poster">[];

type Format = { id: ArtifactFormat; label: string; count: number; editable: number };

// Auth can resolve before this streamed navigation hydrates. Keep its first
// render identical to the server even when the provider already has a user.
const subscribeHydration = () => () => {};

function useSessionFlag(key: string) {
  const [fallback, setFallback] = useState(false);
  const value = useSyncExternalStore(
    (notify) => {
      window.addEventListener(key, notify);
      return () => window.removeEventListener(key, notify);
    },
    () => {
      try { return sessionStorage.getItem(key) === "1"; } catch { return false; }
    },
    () => false,
  );
  function update(enabled: boolean) {
    const attribute = key === "cad:skills-dismissed" ? "data-cad-hide-banner" : "data-cad-hide-rail";
    document.documentElement.toggleAttribute(attribute, enabled);
    try {
      sessionStorage.setItem(key, enabled ? "1" : "0");
      window.dispatchEvent(new Event(key));
    } catch {
      setFallback(enabled);
    }
  }
  return [value || fallback, update] as const;
}

function Announcement() {
  const [dismissed, dismiss] = useSessionFlag("cad:skills-dismissed");
  if (dismissed) return null;
  return (
    <div className={styles.announcement}>
      <GitHubBanner />
      <button type="button" aria-label="Dismiss announcement" onClick={() => dismiss(true)}><X size={15} aria-hidden /></button>
    </div>
  );
}

export default function DirectoryNavigation({ formats, skills: availableSkills, designCounts, persistent = false }: {
  formats: Format[];
  skills?: SkillNavigation;
  persistent?: boolean;
  designCounts: { templates: number; websites: number; apps: number };
}) {
  const pathname = usePathname();
  const skills = persistent && !/^\/skills(?:\/|$)/.test(pathname) ? undefined : availableSkills;
  const search = useSearchParams();
  const { resolvedTheme, setTheme } = useTheme();
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [collapsed, setCollapsed] = useSessionFlag("cad:sidebar-collapsed");
  const [mobileOpen, setMobileOpen] = useState(false);
  const onExplore = pathname === "/explore/library";
  const onTemplates = pathname === "/web-design" || pathname.startsWith("/web-design/");
  const onDesigns = pathname === "/web-design-systems" || pathname.startsWith("/web-design-systems/");
  const onApps = pathname === "/apps" || pathname.startsWith("/apps/");
  const params = new URLSearchParams();
  for (const name of ["q", "format", "access", "sort", "view"]) {
    const value = search.get(name);
    if (onExplore && value) params.set(name, value);
  }
  const currentFormat = formats.find(({ id }) => id === params.get("format"));
  const activeSkill = skills?.find(({ value }) => value === search.get("output"));
  const sourceOnly = params.get("access") === "source";

  function formatHref(id: ArtifactFormat) {
    const next = new URLSearchParams(params);
    next.set("format", id);
    return `/explore/library?${next}`;
  }

  const active = pathname.startsWith("/u/") ? "/members" : [...directory, ...resources, ...tools, ...useCases]
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  function navGroup(title: string, links: typeof directory) {
    return (
      <section>
        <h2>{title}</h2>
        {links.map(({ label, href, icon: Icon }) => (
          <Link key={href} prefetch={primaryPrefetchRoutes.has(href) ? null : false} href={href} aria-current={!currentFormat && !activeSkill && active === href ? "page" : undefined}>
            <Icon aria-hidden /> {label}
          </Link>
        ))}
      </section>
    );
  }

  // Keep the active destination visible without moving the document itself.
  const rail = useRef<HTMLElement>(null);
  useEffect(() => {
    const list = rail.current;
    const selected = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !selected || !list.clientHeight) return;
    const bottom = selected.offsetTop + selected.offsetHeight;
    if (bottom > list.scrollTop + list.clientHeight || selected.offsetTop < list.scrollTop) {
      list.scrollTop = selected.offsetTop - list.clientHeight / 2;
    }
  }, [pathname, currentFormat, activeSkill, collapsed]);

  const nav = (
    <nav aria-label="Directory navigation" className={styles.navigation}>
      {navGroup("Directory", directory)}
      <section>
        <h2>Web design</h2>
        <Link href="/web-design" prefetch={false} aria-current={onTemplates ? "page" : undefined}>
          <PanelsTopLeft aria-hidden /> Templates <span>{designCounts.templates}</span>
        </Link>
        <Link href="/web-design-systems" prefetch={false} aria-current={onDesigns ? "page" : undefined}>
          <Layers aria-hidden /> Design systems <span>{designCounts.websites}</span>
        </Link>
      </section>
      <section>
        <h2>Skills</h2>
        <Link href="/apps" prefetch={false} aria-current={onApps ? "page" : undefined}>
          <Smartphone aria-hidden /> App Design <span>{designCounts.apps}</span>
        </Link>
        {skills ? skills.map(({ value, label, count }) => {
          const Icon = skillIcons[value];
          return <Link key={value} prefetch={false} href={`/skills?output=${encodeURIComponent(value)}`} aria-current={activeSkill?.value === value ? "page" : undefined}>
            <Icon aria-hidden /> {label} <span>{count}</span>
          </Link>;
        }) : formats.filter(({ count }) => count > 0).map(({ id, label, count, editable }) => {
          const Icon = formatIcons[id];
          return (
            <Link key={id} prefetch={false} href={formatHref(id)} aria-current={currentFormat?.id === id ? "page" : undefined}>
              <Icon aria-hidden /> {label} <span>{sourceOnly ? editable : count}</span>
            </Link>
          );
        })}
      </section>
      {navGroup("Tools", tools)}
      {navGroup("Use cases", useCases)}
      {navGroup("Resources", resources)}
      <Link href="/launches/submit" className={styles.mobileSubmit}><Plus aria-hidden /> Submit a launch</Link>
    </nav>
  );
  return <>
    <Announcement />
    <header className={styles.topbar} data-collapsed={collapsed}>
      <div className={styles.identity}>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger aria-controls="directory-navigation-drawer" className={styles.menu} aria-label="Open navigation"><Menu size={19} aria-hidden /></SheetTrigger>
          <SheetContent id="directory-navigation-drawer" side="left" aria-describedby={undefined} className={`${styles.tokens} ${styles.drawer}`}
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest("a")) setMobileOpen(false);
            }}>
            <SheetTitle className="sr-only">Claude AI Directory</SheetTitle>
            <Logo />{nav}
          </SheetContent>
        </Sheet>
        <Logo compactOnMobile />
        <button className={styles.collapse} aria-expanded={!collapsed} aria-label={collapsed ? "Show sidebar" : "Hide sidebar"} type="button" onClick={() => setCollapsed(!collapsed)}>
          <PanelLeft size={16} aria-hidden />
        </button>
      </div>
      <div className={styles.utilities}>
        <DirectorySearch key={pathname + "?" + params} explore={onExplore} params={params} />
        <ReleaseMenu />
        <button className={styles.theme} type="button" aria-label="Switch theme" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
          <Sun size={17} className="hidden dark:block" aria-hidden /><Moon size={17} className="dark:hidden" aria-hidden />
        </button>
        <Link href="/launches/submit" className={styles.submit}><Plus size={15} aria-hidden /> Submit a launch</Link>
        {hydrated && isAuthenticated && user && !isLoading ? (
          <><NotificationBell /><UserMenu user={user} logout={logout} /></>
        ) : <SignInButton className={styles.signIn}>Sign in</SignInButton>}
      </div>
    </header>
    <aside ref={rail} className={styles.rail}>{nav}</aside>
  </>;
}
