"use client";

import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownUp,
  Atom,
  BellOff,
  Blocks,
  BookOpen,
  BookText,
  Compass,
  FilePen,
  FileText,
  Image as ImageIcon,
  MessageSquareText,
  PanelsTopLeft,
  Presentation,
  RefreshCcw,
  Scale,
  ScanEye,
  ScanSearch,
  Scissors,
  Shapes,
  Sheet,
  ShieldAlert,
  ShieldCheck,
  Ship,
  Smile,
  Stamp,
  SwatchBook,
  Type as TypeIcon,
  Wand2,
  Wrench,
  ArrowLeft,
  BadgeCheck,
  Bot,
  Briefcase,
  Bug,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Code2,
  Container,
  Cpu,
  Database,
  FlaskConical,
  GitPullRequest,
  GraduationCap,
  HeartPulse,
  Landmark,
  ListChecks,
  Megaphone,
  MessageSquare,
  Palette,
  Plane,
  Plug,
  ArrowUpRight,
  Plus,
  Puzzle,
  Rocket,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  TestTube2,
  Upload,
  Workflow,
  type LucideProps,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { track } from "@/lib/analytics";
import { openAdvertiseDialog } from "@/lib/advertise";
import { DirectoryRow } from "@/components/directory/DirectoryList";
import type { DirectoryItem, DirectoryType, SortKey } from "@/lib/directory";
import { cn } from "@/lib/utils";
import ConnectorContinuation, { DIRECTORY_BATCH as PAGE } from "./ConnectorContinuation";
import indexStyles from "./directory-index.module.css";

// Discover layout for /skills, /mcp and /agents, modelled on how Claude
// presents Skills and Connectors: a toolbar, card sections, a category grid,
// and a row list for search, a category, or "Show all".

type Icon = ComponentType<LucideProps>;

const TYPE_TABS: { type: DirectoryType; label: string; href: string; noun: string }[] = [
  { type: "skill", label: "Skills", href: "/skills", noun: "skills" },
  { type: "mcp", label: "MCP servers", href: "/mcp", noun: "MCP servers" },
  { type: "agent", label: "Agents", href: "/agents", noun: "agents" },
];

const TYPE_ICON: Record<DirectoryType, Icon> = { skill: Sparkles, mcp: Plug, agent: Bot, plugin: Puzzle, prompt: MessageSquare };

const CATEGORY_ICON: Record<string, Icon> = {
  business: Briefcase,
  finance: Landmark,
  development: Code2,
  code: Code2,
  coding: Code2,
  productivity: ListChecks,
  healthcare: HeartPulse,
  data: Database,
  marketing: Megaphone,
  design: Palette,
  communication: MessageSquare,
  travel: Plane,
  automation: Workflow,
  research: FlaskConical,
  search: Search,
  system: Cpu,
  education: GraduationCap,
  media: Clapperboard,
  testing: TestTube2,
  debugging: Bug,
  devops: Container,
  "code-review": GitPullRequest,
  security: Shield,
};

const LABEL_WORDS: Record<string, string> = { ai: "AI", api: "API", devops: "DevOps", mcp: "MCP", seo: "SEO", ui: "UI", ux: "UX" };
export const categoryLabel = (value: string) =>
  value
    .replace(/[-_]+/g, " ")
    .split(" ")
    .map((w, i) => LABEL_WORDS[w.toLowerCase()] ?? (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");

// Specific icons for resources without a logo, matched on words in the name
// (then tags). First match wins; otherwise the category icon, then the type icon.
const KEYWORD_ICONS: [RegExp, Icon][] = [
  [/\bpdf\b/, FileText],
  [/\b(word|docx)\b/, FilePen],
  [/\b(excel|spreadsheet|xlsx)\b/, Sheet],
  [/\b(powerpoint|presentation|pptx|slides?)\b/, Presentation],
  [/discernment|judg/, Scale],
  [/academy|course|learn|tutor/, GraduationCap],
  [/api reference|\bapi\b/, BookOpen],
  [/react|artifact/, Atom],
  [/\bgif\b|emoji|slack/, Smile],
  [/communication|announce/, Megaphone],
  [/documentation|co-author|\bdocs?\b/, BookText],
  [/skill creator|build custom/, Wand2],
  [/\bmcp\b/, Plug],
  [/playwright|web app test/, FlaskConical],
  [/algorithmic|generative/, Shapes],
  [/theme/, SwatchBook],
  [/brand|identity/, Stamp],
  [/poster|visual art|\bart\b/, ImageIcon],
  [/frontend|\bui\b|interface/, PanelsTopLeft],
  [/threat/, ShieldAlert],
  [/security|audit/, ShieldCheck],
  [/\btdd\b/, RefreshCcw],
  [/\btest/, TestTube2],
  [/debug|\bbug/, Bug],
  [/error|detective/, ScanSearch],
  [/silent|failure/, BellOff],
  [/deploy|release/, Rocket],
  [/troubleshoot|devops/, Wrench],
  [/kubernetes|\bk8s\b|container/, Ship],
  [/search/, Search],
  [/\btype\b|typing/, TypeIcon],
  [/architect/, Blocks],
  [/pull request|\bpr\b/, GitPullRequest],
  [/comment/, MessageSquareText],
  [/simplif/, Scissors],
  [/review/, ScanEye],
  [/explor/, Compass],
];

/** Index into KEYWORD_ICONS for a name/tags, or -1. Pure, so render code can look the icon up. */
function keywordIndex(name: string, tags: string[] = []) {
  const n = name.toLowerCase();
  let i = KEYWORD_ICONS.findIndex(([re]) => re.test(n));
  if (i < 0) {
    const t = tags.join(" ").toLowerCase();
    i = KEYWORD_ICONS.findIndex(([re]) => re.test(t));
  }
  return i;
}

/** The icon a resource gets when it has no logo: by name, else category, else type. */
export function CategoryGlyph({
  category,
  type,
  name = "",
  tags,
  className,
}: {
  category: string;
  type: DirectoryType;
  name?: string;
  tags?: string[];
  className?: string;
}) {
  const i = keywordIndex(name, tags);
  const Glyph = i >= 0 ? KEYWORD_ICONS[i][1] : CATEGORY_ICON[category.toLowerCase()] ?? TYPE_ICON[type];
  return <Glyph className={className} strokeWidth={1.6} aria-hidden="true" />;
}

const SORT_LABEL: Record<SortKey, string> = { trending: "Trending", top: "Most popular", new: "Newest" };

// --- Small pieces --------------------------------------------------------------

const TYPE_NOUN: Record<DirectoryType, string> = { skill: "Skill", mcp: "MCP server", agent: "Agent", plugin: "Plugin", prompt: "Prompt" };

export function Tile({ item, size = 48 }: { item: DirectoryItem; size?: number }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const i = keywordIndex(item.name, item.tags);
  const Glyph = i >= 0 ? KEYWORD_ICONS[i][1] : CATEGORY_ICON[item.category.toLowerCase()] ?? TYPE_ICON[item.type];
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-lg border border-border bg-[var(--cad-tile)] text-foreground/80"
      style={{ backgroundColor: item.iconUrl?.startsWith("/logos/mcp/") ? "#fff" : undefined, width: size, height: size }}
    >
      {item.iconUrl && failedSrc !== item.iconUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.iconUrl} alt="" className="rounded object-contain" style={{ width: size * 0.56, height: size * 0.56 }} onError={() => setFailedSrc(item.iconUrl)}
          ref={image => { if (image?.complete && !image.naturalWidth) setFailedSrc(item.iconUrl); }} />
      ) : (
        <Glyph style={{ width: Math.round(size * 0.42), height: Math.round(size * 0.42) }} strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

function metricText(item: DirectoryItem) {
  if (!item.metric) return null;
  return item.metric.label === "reference server" ? null : `${item.metric.value} ${item.metric.label}`;
}

/** Card like claude.ai/directory: logo tile, name + check, two lines, "Type · by X". */
export function ResourceCard({ item }: { item: DirectoryItem }) {
  const meta = [TYPE_NOUN[item.type], item.author ? `by ${item.author}` : null, metricText(item)].filter(Boolean);
  return (
    <article className="group relative flex gap-3.5 rounded-[11px] border border-border p-3.5 transition-colors hover:bg-[var(--cad-surface)]">
      <Tile item={item} />
      <div className="min-w-0 flex-1">
        <h3 className="flex min-w-0 items-center gap-1.5 text-[14px] font-medium text-foreground">
          <Link href={item.href} className="truncate after:absolute after:inset-0 after:rounded-[11px] after:content-['']">
            {item.name}
          </Link>
          {item.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label="Official" />}
        </h3>
        <p className="mt-[3px] line-clamp-2 text-[13px] leading-[1.35] text-[var(--cad-desc)]">{item.description}</p>
        <p className="mt-1 truncate text-[13px] text-muted-foreground">{meta.join("  ·  ")}</p>
      </div>
    </article>
  );
}

/** Compact two-column rows, used for category sections so a long page has some rhythm. */
function RowList({ items }: { items: DirectoryItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.key} className="border-b border-border/70">
          <Link href={item.href} className="group -mx-2 flex items-center gap-3 rounded-[8px] px-2 py-3 transition-colors hover:bg-[var(--cad-surface)]">
            <Tile item={item} size={36} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[14px] font-medium text-foreground">{item.name}</span>
                {item.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label="Official" />}
              </span>
              <span className="block truncate text-[13px] text-[var(--cad-desc)]">{item.description}</span>
            </span>
            {metricText(item) && <span className="hidden shrink-0 font-mono text-[11.5px] text-muted-foreground sm:inline">{metricText(item)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Every category with its count: crawlable links that open the filtered list in place. */
function CategoryTiles({ categories, type, noun, onOpen }: { categories: [string, number][]; type: DirectoryType; noun: string; onOpen: (cat: string) => void }) {
  return (
    <section className="mt-14">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="font-sans text-[22px] font-normal leading-tight text-foreground">Browse by category</h2>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map(([cat, count]) => (
          <a
            key={cat}
            href={`?category=${encodeURIComponent(cat)}`}
            onClick={(e) => {
              e.preventDefault();
              onOpen(cat);
            }}
            className="group flex items-center gap-3 rounded-[10px] border border-border px-3.5 py-3 transition-colors hover:border-[var(--cad-line-hover)] hover:bg-[var(--cad-surface)]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-foreground/[0.06] text-muted-foreground group-hover:text-foreground">
              <CategoryGlyph category={cat} type={type} className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] text-foreground">{categoryLabel(cat)}</span>
              <span className="block font-mono text-[11px] text-muted-foreground">{`${count} ${count === 1 ? noun.replace(/s$/, "") : noun}`}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-14">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="font-sans text-[22px] font-normal leading-tight text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Collection band gradients (tinted like the directory's curated carousel).
// Light pastels in light mode, deep tones in dark mode; text uses the theme foreground on both.
const BANDS = [
  "from-[#eef5f0] to-[#cfe3d7] dark:from-[#1d2b25] dark:to-[#34594a]",
  "from-[#eef2f8] to-[#cfdced] dark:from-[#1c2433] dark:to-[#2f4a6b]",
  "from-[#f8f1ea] to-[#ebd6c3] dark:from-[#2b2119] dark:to-[#5a3d2a]",
  "from-[#f3eff8] to-[#ddd2eb] dark:from-[#241d2e] dark:to-[#46365e]",
];

interface Collection {
  category: string;
  items: DirectoryItem[];
  count: number;
}

/** "Collections" carousel: the biggest categories, with their best-known logos. Real data only. */
function CollectionCarousel({
  collections,
  noun,
  onExplore,
  advertise = false,
}: {
  collections: Collection[];
  noun: string;
  onExplore: (category: string) => void;
  /** Show "Get your MCP featured" in the corner (opens the sponsor dialog). */
  advertise?: boolean;
}) {
  const [index, setIndex] = useState(0);
  if (collections.length === 0) return null;
  const current = collections[index % collections.length];
  const go = (d: number) => setIndex((i) => (i + d + collections.length) % collections.length);
  return (
    <div className="mt-10">
      <div className={cn("relative overflow-hidden rounded-[11px] border border-border bg-gradient-to-b px-6 pb-7 pt-7 text-center", BANDS[index % BANDS.length])}>
        {advertise && (
          <button
            type="button"
            onClick={() => {
              track("ad_slot_clicked", { slot: "collection" });
              openAdvertiseDialog(undefined, "sidebar");
            }}
            className="absolute right-3 top-3 hidden items-center gap-1.5 rounded-full border border-foreground/15 bg-background/40 px-3 py-1.5 text-[12px] text-foreground/85 backdrop-blur transition-colors hover:bg-background/70 hover:text-foreground sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Get your MCP featured
          </button>
        )}
        <p className="text-[12px] uppercase tracking-[0.08em] text-foreground/60">Collection · {current.count} {noun}</p>
        <h2 className="mt-1.5 font-sans text-[20px] font-normal text-foreground">
          {`Top ${categoryLabel(current.category).toLowerCase()} ${noun}`}
        </h2>
        <p className="mt-1 text-[14px] text-foreground/75">{`Top-ranked ${noun} for ${categoryLabel(current.category).toLowerCase()} work.`}</p>
        <div className="mx-auto mt-5 flex max-w-[640px] flex-wrap items-end justify-center gap-3">
          {current.items.map((item, i) => (
            <Link
              key={item.key}
              href={item.href}
              title={item.name}
              aria-label={item.name}
              className={cn(
                "rounded-xl shadow-lg shadow-black/30 transition-transform hover:-translate-y-0.5",
                i % 2 === 1 && "translate-y-2",
              )}
            >
              <Tile item={item} size={i % 3 === 1 ? 60 : 48} />
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onExplore(current.category)}
          className="mt-6 inline-flex h-9 cursor-pointer items-center rounded-lg bg-background/80 px-4 text-[14px] font-medium text-foreground ring-1 ring-white/10 transition-colors hover:bg-background"
        >
          Explore
        </button>
        {collections.length > 1 && (
          <>
            <button type="button" aria-label="Previous collection" onClick={() => go(-1)} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/70 text-foreground hover:bg-background">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Next collection" onClick={() => go(1)} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/70 text-foreground hover:bg-background">
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
      {collections.length > 1 && (
        <div className="mt-4 flex justify-center gap-1.5">
          {collections.map((c, i) => (
            <button
              key={c.category}
              type="button"
              aria-label={`Show ${categoryLabel(c.category)}`}
              onClick={() => setIndex(i)}
              className={cn("h-1.5 cursor-pointer rounded-full transition-all", i === index % collections.length ? "w-7 bg-foreground" : "w-1.5 bg-foreground/30")}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// --- Page ----------------------------------------------------------------------

interface DiscoverListingProps {
  type: DirectoryType;
  title: string;
  description: string;
  items: DirectoryItem[];
  orders?: Record<SortKey, string[]>;
  searchPlaceholder: string;
  initialCategory?: string;
  initialQuery?: string;
  emptyMessage?: string;
  afterCollections?: ReactNode;
  compactHeader?: ReactNode;
  compact?: boolean;
  connectors?: boolean;
}

export default function DiscoverListing({
  type,
  title,
  description,
  items,
  orders,
  searchPlaceholder,
  initialCategory = "",
  initialQuery = "",
  emptyMessage = "Nothing matches that yet.",
  afterCollections,
  compactHeader,
  compact = false,
  connectors = false,
}: DiscoverListingProps) {
  const params = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory === "All" ? "" : initialCategory);
  const [showAll, setShowAll] = useState(params.get("view") === "all");
  const initialSort = params.get("sort") as SortKey | null;
  const [sort, setSort] = useState<SortKey>(initialSort && initialSort in SORT_LABEL ? initialSort : "trending");
  const [visible, setVisible] = useState(PAGE);

  // MCP created_at values are bulk-import dates, so "Newest" means nothing there.
  const sorts: SortKey[] = type === "mcp" ? ["trending", "top"] : ["trending", "top", "new"];
  const tab = TYPE_TABS.find((t) => t.type === type);
  // Plugins have no tab here but still need their own name ("Top database plugins", not "Resources for database").
  const noun = tab?.noun ?? (type === "plugin" ? "plugins" : "resources");

  // Shareable, non-indexed filtered views.
  useEffect(() => {
    const next = new URLSearchParams(window.location.search);
    const set = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key));
    set("search", query.trim());
    set("category", category);
    set("view", showAll ? "all" : "");
    set("sort", sort === "trending" ? "" : sort);
    const qs = next.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [query, category, showAll, sort]);

  // One search_performed per settled query, not per keystroke.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const id = window.setTimeout(() => track("search_performed", { query: q, resource_type: type === "prompt" ? undefined : type }), 900);
    return () => window.clearTimeout(id);
  }, [query, type]);

  const ordered = useMemo(() => {
    if (!orders) return items;
    const byKey = new Map(items.map((i) => [i.key, i]));
    return orders[sort].map((k) => byKey.get(k)).filter((i): i is DirectoryItem => Boolean(i));
  }, [items, orders, sort]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) if (item.category) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cat = category.toLowerCase();
    return ordered.filter((item) => {
      if (cat && !item.category.toLowerCase().includes(cat)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.author ?? "").toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [ordered, query, category]);

  // Home sections: Top, Trending, New, then the biggest categories. Deduped so a
  // small catalog never repeats an item.
  const home = useMemo(() => {
    const byKey = new Map(items.map((i) => [i.key, i]));
    const used = new Set<string>();
    const take = (keys: string[] | undefined, n: number) => {
      const out: DirectoryItem[] = [];
      for (const k of keys ?? []) {
        if (out.length >= n) break;
        const item = byKey.get(k);
        if (item && !used.has(k)) {
          used.add(k);
          out.push(item);
        }
      }
      return out;
    };
    const fallback = items.map((i) => i.key);
    const topKeys = orders?.top ?? fallback;
    const sections: { title: string; items: DirectoryItem[]; sort?: SortKey; category?: string; compact?: boolean }[] = [
      { title: `Top ${noun}`, items: take(topKeys, 9), sort: "top" },
      { title: "Trending", items: take(orders?.trending ?? fallback, 6), sort: "trending" },
    ];
    // Same reason as the sort tabs: MCP import dates make "New" meaningless.
    if (type !== "mcp") sections.push({ title: "New", items: take(orders?.new, 6), sort: "new" });
    // Then every category with enough entries, each showing its own best (repeats from above are fine).
    for (const [cat, count] of categories.filter(([, n]) => n >= 3).slice(0, 12)) {
      const inCat = topKeys.map((k) => byKey.get(k)).filter((i): i is DirectoryItem => Boolean(i) && i!.category === cat);
      sections.push({ title: `${categoryLabel(cat)} ${noun}`, items: inCat.slice(0, count > 6 ? 6 : count), category: cat, compact: true });
    }
    return sections.filter((s) => s.items.length >= 3 || (s.sort === "top" && s.items.length > 0));
  }, [items, orders, noun, categories, type]);

  // Carousel: the biggest categories with at least 4 items, logos first.
  const collections = useMemo<Collection[]>(() => {
    const topKeys = orders?.top ?? items.map((i) => i.key);
    const byKey = new Map(items.map((i) => [i.key, i]));
    return categories
      // Small directories (agents) get collections from 3 items, larger ones from 4.
      .filter(([, count]) => count >= (items.length < 60 ? 3 : 4))
      .slice(0, 4)
      .map(([cat, count]) => {
        const inCat = topKeys.map((k) => byKey.get(k)).filter((i): i is DirectoryItem => Boolean(i) && i!.category === cat);
        const withLogos = [...inCat.filter((i) => i.iconUrl), ...inCat.filter((i) => !i.iconUrl)];
        return { category: cat, count, items: withLogos.slice(0, 7) };
      });
  }, [items, orders, categories]);

  const listMode = showAll || Boolean(query.trim()) || Boolean(category);
  const openList = (nextSort: SortKey) => {
    setSort(nextSort);
    setShowAll(true);
    setVisible(PAGE);
    window.scrollTo({ top: 0 });
  };
  const openCategory = (cat: string) => {
    setCategory(cat);
    setVisible(PAGE);
    window.scrollTo({ top: 0 });
  };
  const backToDiscover = () => {
    setQuery("");
    setCategory("");
    setShowAll(false);
    setSort("trending");
  };
  const showAllButton = (onClick: () => void) => (
    <button type="button" onClick={onClick} className="cursor-pointer text-[14px] text-foreground transition-opacity hover:opacity-75">
      Show all
    </button>
  );

  const heading = category ? categoryLabel(category) : title;
  const shown = filtered.slice(0, visible);
  const filterLabel = category ? categoryLabel(category) : "All";
  const more = shown.length < filtered.length;

  if (compact) {
    const hasFilters = Boolean(query.trim() || category);
    const resources = connectors ? "connectors" : type === "prompt" ? "prompts" : noun;
    const resourceName = type === "mcp" ? "MCP server" : TYPE_NOUN[type].toLowerCase();
    const submitLabel = `Submit ${type === "agent" || type === "mcp" ? "an" : "a"} ${resourceName}`;
    const listTitleId = `${type}-list-title`;
    return (
      <>
        {compactHeader ?? <div className={indexStyles.heading}>
          <div>
            <h1 className={indexStyles.title}>{title}</h1>
            <p className={indexStyles.description}>{description}</p>
          </div>
          {type === "plugin" ? (
            <a href="https://claude.com/docs/plugins/submit" target="_blank" rel="noopener noreferrer" className={indexStyles.action}>
              <Plus className="h-3.5 w-3.5" aria-hidden /> Submit to Claude Marketplace
            </a>
          ) : (
            <Link href={type === "prompt" ? "/explore/submit" : `/submit?type=${type}`} className={indexStyles.action}>
              <Plus className="h-3.5 w-3.5" aria-hidden /> {type === "prompt" ? "Share an artifact" : submitLabel}
            </Link>
          )}
        </div>}

        <div className={indexStyles.toolbar} role="group" aria-label={`Filter ${resources}`}>
          <label className={indexStyles.search}>
            <span className="sr-only">Search {resources}</span>
            <Search className={indexStyles.searchIcon} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(PAGE);
              }}
              placeholder={searchPlaceholder}
            />
          </label>
          <select
            aria-label={`Filter ${resources} by category`}
            className={indexStyles.select}
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setVisible(PAGE);
            }}
          >
            <option value="">All categories</option>
            {category && !categories.some(([value]) => value === category) && (
              <option value={category}>{categoryLabel(category)}</option>
            )}
            {categories.map(([value, count]) => (
              <option key={value} value={value}>{categoryLabel(value)} ({count})</option>
            ))}
          </select>
          {orders && (
            <select
              aria-label={`Sort ${resources}`}
              className={indexStyles.select}
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as SortKey);
                setVisible(PAGE);
              }}
            >
              {sorts.map((key) => <option key={key} value={key}>{SORT_LABEL[key]}</option>)}
              {!sorts.includes(sort) && <option value={sort}>{SORT_LABEL[sort]}</option>}
            </select>
          )}
        </div>

        <section aria-labelledby={listTitleId}>
          <div className={indexStyles.meta}>
            <h2 id={listTitleId} className={indexStyles.metaLabel}>{hasFilters ? "Results" : connectors ? "All connectors" : type === "mcp" ? "All servers" : "Results"}</h2>
            <p role="status">{connectors
              ? `${shown.length} of ${filtered.length} ${filtered.length === 1 ? "connector" : "connectors"}`
              : `${filtered.length} ${type === "mcp" ? (filtered.length === 1 ? "server" : "servers") : (filtered.length === 1 ? "result" : "results")}`}</p>
          </div>
          {shown.length > 0 ? (
            <ol className={indexStyles.list}>
              {shown.map((item, index) => (
                <DirectoryRow key={item.key} item={item} rank={index + 1} showType={false} compact />
              ))}
            </ol>
          ) : (
            <div className={indexStyles.empty}>
              <p className={indexStyles.emptyLead}>
                {hasFilters ? `No ${resources} match your filters` : `No ${resources} to display`}
              </p>
              {hasFilters ? (
                <button type="button" className={indexStyles.action} onClick={backToDiscover}>Clear filters</button>
              ) : (
                <Link href="/explore/library" className={indexStyles.action}>Browse examples</Link>
              )}
            </div>
          )}
          {more && (connectors ? (
            <ConnectorContinuation visible={visible} total={filtered.length} setVisible={setVisible} />
          ) : (
            <div className={indexStyles.more}>
              <button type="button" className={indexStyles.action} onClick={() => setVisible(visible + PAGE)}>
                Show more {resources}
              </button>
            </div>
          ))}
        </section>
        {afterCollections}
      </>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1136px] px-4 pb-20 pt-10 md:px-8 md:pt-12">
      {listMode ? (
        <button
          type="button"
          onClick={backToDiscover}
          className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {tab?.label ?? title}
        </button>
      ) : null}
      <h1 className="text-[34px] font-light leading-tight text-foreground md:text-[38px]">{heading}</h1>
      {!listMode && <p className="mt-1.5 max-w-[62ch] text-[15px] leading-relaxed text-[var(--cad-desc)]">{description}</p>}

      {/* Search, filter, submit */}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-[280px]">
          <span className="sr-only">{searchPlaceholder}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE);
            }}
            placeholder={searchPlaceholder}
            className="h-[42px] w-full rounded-lg border border-border bg-transparent pl-11 pr-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:border-[#3b82f6] focus:outline-none"
          />
        </label>

        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`Filter: ${filterLabel}`} className="inline-flex h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--cad-control)] px-4 text-[15px] text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground">
            <SlidersHorizontal className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">Filter: {filterLabel}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-[65vh] w-60 overflow-y-auto">
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Type</DropdownMenuLabel>
            {TYPE_TABS.map((t) => (
              <DropdownMenuItem key={t.type} asChild>
                <Link href={t.href}>
                  <span className="flex-1">{t.label}</span>
                  {t.type === type && <Check className="h-4 w-4" />}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Sort</DropdownMenuLabel>
            {sorts.map((key) => (
              <DropdownMenuItem key={key} onClick={() => openList(key)}>
                <span className="flex-1">{SORT_LABEL[key]}</span>
                {listMode && sort === key && <ArrowDownUp className="h-3.5 w-3.5" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Category</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setCategory("")}>
              <span className="flex-1">All categories</span>
              {!category && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
            {categories.map(([value, count]) => (
              <DropdownMenuItem key={value} onClick={() => openCategory(value)}>
                <span className="flex-1">{categoryLabel(value)}</span>
                <span className="text-xs text-muted-foreground">{count}</span>
                {category === value && <Check className="h-4 w-4" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-border bg-[var(--cad-surface)] px-4 text-[15px] text-foreground transition-colors hover:bg-[var(--cad-control)]">
            <Plus className="h-4 w-4" />
            Submit
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            {type === "plugin" ? (
              // Plugins are listed from published marketplaces, so the route in is Anthropic's own submission.
              <DropdownMenuItem asChild>
                <a href="https://claude.com/docs/plugins/submit" target="_blank" rel="noopener noreferrer" className="gap-2.5">
                  <Upload className="h-4 w-4" />
                  <span className="flex-1">Submit to Claude Marketplace</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                </a>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem asChild>
                <Link href={type === "prompt" ? "/explore/submit" : `/submit?type=${type}`} className="gap-2.5">
                  <Upload className="h-4 w-4" />
                  Submit {type === "mcp" ? "an MCP server" : type === "agent" ? "an Agent" : "a Skill"}
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
              <Link href="/launches/submit" className="gap-2.5">
                <Rocket className="h-4 w-4" />
                Launch an app
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {listMode ? (
        <>
          <p className="mt-8 text-[13px] text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? noun.replace(/s$/, "") : noun}
            {!query && !category && ` · ${SORT_LABEL[sort]}`}
          </p>
          {filtered.length === 0 ? (
            <div className="mt-4 rounded-[11px] border border-dashed border-border px-6 py-12 text-center text-[14px] text-muted-foreground">
              {emptyMessage}{" "}
              <button type="button" onClick={backToDiscover} className="cursor-pointer text-foreground underline underline-offset-4">
                Clear filters
              </button>
            </div>
          ) : (
            // One per row, same as the homepage list.
            <ol className="mt-4 border-t border-border/70">
              {shown.map((item, index) => (
                <DirectoryRow key={item.key} item={item} rank={index + 1} showType={false} />
              ))}
            </ol>
          )}
          {filtered.length > shown.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE)}
                className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-[var(--cad-control)] px-5 text-[14px] text-foreground hover:bg-[var(--cad-control-active)]"
              >
                Show more
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <CollectionCarousel collections={collections} noun={noun} onExplore={openCategory} advertise={type === "mcp"} />
          {afterCollections}
          {categories.length > 3 && <CategoryTiles categories={categories.filter(([c, n]) => c && n >= 2)} type={type} noun={noun} onOpen={openCategory} />}
          {home.map((section) => (
            <Section
              key={section.title}
              title={section.title}
              action={showAllButton(() => (section.category ? openCategory(section.category) : openList(section.sort ?? "trending")))}
            >
              {section.compact ? (
                <RowList items={section.items} />
              ) : (
                // Top / Trending / New: ranked rows, same as every other list on the site.
                <ol className="border-t border-border/70">
                  {section.items.map((item, index) => (
                    <DirectoryRow key={item.key} item={item} rank={index + 1} showType={false} />
                  ))}
                </ol>
              )}
            </Section>
          ))}
        </>
      )}
    </div>
  );
}
