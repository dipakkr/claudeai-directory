"use client";

import { FinalPreview, FormSection, LaunchPricing, PREVIEW, ReviewSteps, STEPS } from "./LaunchReview";
import styles from "./launch-submit.module.css";
import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Copy,
  ExternalLink,
  Linkedin,
  Loader2,
  Sparkles,
} from "lucide-react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { faviconFor } from "@/lib/directory";
import {
  useLaunchAutofill,
  useAiDraftConfig,
  useLaunchAiDraft,
  type LaunchAiDraft,
  useUploadConfig,
  useMyShowcaseProjects,
  useSubmitShowcaseProject,
  useVerifyShowcaseBadge,
  type LaunchAutofill,
  type ShowcaseSubmission,
} from "@/hooks/use-showcase";
import { ClaudeBuildFields, claudeBuildPayload, EMPTY_CLAUDE_BUILD } from "@/components/launches/ClaudeBuildFields";
import { MediaUpload } from "@/components/launches/MediaUpload";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LaunchEntry, LaunchReading } from "./LaunchStart";
import type { ShowcaseProject } from "@/types";

type Media = { logo: string[]; screenshot: string[]; video: string[] };

const SITE_URL = "https://www.claudeai.directory";

import { LinkUpgradeDialog } from "@/components/launches/LinkUpgradeDialog";
import { CATEGORIES, TOPICS, LAUNCH_LINK_PRICE, isLaunchLive } from "@/lib/launch-options";
import { formatLaunchDate } from "@/lib/launch-weeks";
import { TopicSelect } from "@/components/launches/TopicSelect";
import { track } from "@/lib/analytics";

const EMPTY_FORM = {
  app_url: "",
  title: "",
  tagline: "",
  category: "Web app",
  topics: [] as string[],
  description: "",
  audience: "",
  problem: "",
  solution: "",
  unique: "",
  platforms: [] as string[],
  tags: "",
  use_cases: "",
  images: "",
  demo_video_url: "",
  github_url: "",
  twitter: "",
  github: "",
  linkedin: "",
  feedback_prompt: "",
  maker_comment: "",
  share_to_feed: true,
  claudeBuild: EMPTY_CLAUDE_BUILD,
};

type Form = typeof EMPTY_FORM;

// Filled, full-width fields (DevHunt-style): no visible border until focus.
const inputClass =
  "h-12 w-full rounded-[10px] border border-transparent bg-foreground/[0.06] px-4 text-[15px] text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-[var(--cad-line-hover)] focus:outline-none";
const textareaClass =
  "w-full rounded-[10px] border border-transparent bg-foreground/[0.06] px-4 py-3 text-[15px] leading-6 text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-[var(--cad-line-hover)] focus:outline-none";

function splitList(value: string, separator: RegExp = /[,\n]/) {
  return value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function socialUrl(value: string, base: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${base}${trimmed.replace(/^@/, "")}`;
}

function launchPayload(form: Form, media: Media): ShowcaseSubmission {
  const appUrl = normalizeUrl(form.app_url);
  const overview = {
    audience: form.audience.trim() || undefined,
    problem: form.problem.trim() || undefined,
    solution: form.solution.trim() || undefined,
    unique: form.unique.trim() || undefined,
  };
  const socials = {
    twitter: socialUrl(form.twitter, "https://x.com/"),
    github: socialUrl(form.github, "https://github.com/"),
    linkedin: socialUrl(form.linkedin, "https://www.linkedin.com/in/"),
  };
  return {
    title: form.title.trim(),
    tagline: form.tagline.trim() || undefined,
    description: form.description.trim(),
    app_url: appUrl,
    demo_url: appUrl,
    github_url: form.github_url.trim() || undefined,
    category: form.category,
    topics: form.topics,
    tech_stack: splitList(form.tags),
    skills_used: [],
    use_cases: splitList(form.use_cases, /\n/),
    feedback_prompt: form.feedback_prompt.trim() || undefined,
    maker_comment: form.maker_comment.trim(),
    share_to_feed: form.share_to_feed,
    ...claudeBuildPayload(form.claudeBuild),
    gallery_images: [...media.screenshot, ...splitList(form.images, /\s*\n\s*/).filter(isValidUrl)].slice(0, 8),
    logo_url: media.logo[0],
    video_url: media.video[0],
    demo_video_url: form.demo_video_url.trim() || undefined,
    platforms: form.platforms,
    overview: Object.values(overview).some(Boolean) ? overview : undefined,
    creator_socials: Object.values(socials).some(Boolean) ? socials : undefined,
  };
}

type ReviewIssue = { step: number; field: string; message: string };

function validateBefore(step: number, form: Form): ReviewIssue | null {
  if (step > 0) {
    if (!isValidUrl(normalizeUrl(form.app_url))) return { step: 0, field: "app_url", message: "Enter a website URL, such as https://yourapp.com." };
    if (!form.title.trim()) return { step: 0, field: "title", message: "Enter your app’s name." };
    if (!form.description.trim()) return { step: 0, field: "description", message: "Describe what your app does." };
  }
  if (step === PREVIEW) {
    const comment = form.maker_comment.trim();
    if (comment.length < 20) return { step: 2, field: "maker_comment", message: "Write at least 20 characters for your first comment." };
    if (/because \.\.\.|feedback on \.\.\.|(^|\n)\s*(- )?\.\.\.\s*($|\n)/.test(comment)) {
      return { step: 2, field: "maker_comment", message: "Replace the ... placeholders with your own words." };
    }
  }
  return null;
}

function listingUrl(app: ShowcaseProject) {
  return `${SITE_URL}/launches/${app.id}`;
}

type BadgeOption = { id: string; label: string; style: "launched" | "upvotes" | "minimal"; theme: "light" | "dark"; width: number; height: number };

// Every option is an image wrapped in a link to the listing, which is what
// badge verification looks for, so any of them verifies.
const BADGE_OPTIONS: BadgeOption[] = [
  { id: "launched-light", label: "Listed", style: "launched", theme: "light", width: 220, height: 54 },
  { id: "launched-dark", label: "Listed, dark", style: "launched", theme: "dark", width: 220, height: 54 },
  { id: "upvotes-light", label: "Live upvotes", style: "upvotes", theme: "light", width: 262, height: 54 },
  { id: "upvotes-dark", label: "Live upvotes, dark", style: "upvotes", theme: "dark", width: 262, height: 54 },
  { id: "minimal-light", label: "Compact", style: "minimal", theme: "light", width: 196, height: 28 },
  { id: "minimal-dark", label: "Compact, dark", style: "minimal", theme: "dark", width: 196, height: 28 },
];

function badgePath(app: ShowcaseProject, option: BadgeOption) {
  const params = new URLSearchParams();
  if (option.style !== "launched") params.set("style", option.style);
  if (option.theme !== "light") params.set("theme", option.theme);
  const qs = params.toString();
  return `/badge/${app.id}${qs ? `?${qs}` : ""}`;
}

function badgeSnippet(app: ShowcaseProject, option: BadgeOption, format: "html" | "markdown") {
  const img = `${SITE_URL}${badgePath(app, option)}`;
  const alt = `${app.title} - Listed on Claude AI Directory`;
  if (format === "markdown") return `[![${alt}](${img})](${listingUrl(app)})`;
  return `<a href="${listingUrl(app)}" target="_blank" rel="noopener"><img src="${img}" alt="${alt.replace(/"/g, "&quot;")}" width="${option.width}" height="${option.height}" /></a>`;
}

function errorDetail(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.data && typeof error.data === "object" && "detail" in error.data) {
    const detail = error.data.detail;
    if (typeof detail === "string" && detail.trim()) return detail;
  }
  return fallback;
}

/* ---------- small building blocks ---------- */

function Field({
  label,
  htmlFor,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-3 text-[14px] text-muted-foreground">
        <span>
          {label}
          {required && <span className="ml-0.5 text-primary">*</span>}
        </span>
        {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function ChipGroup({
  options,
  value,
  onToggle,
  label,
}: {
  options: string[];
  value: string[];
  onToggle: (option: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = value.includes(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors ${
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:border-[var(--cad-line-hover)] hover:text-foreground"
            }`}
          >
            {active && <Check className="h-3 w-3" />}
            {option}
          </button>
        );
      })}
    </div>
  );
}

function Logo({ url, logoUrl, name, className }: { url?: string; logoUrl?: string | null; name: string; className: string }) {
  const normalized = url ? normalizeUrl(url) : "";
  const src = logoUrl || (normalized && isValidUrl(normalized) ? faviconFor(normalized) : null);
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-border bg-card font-semibold text-muted-foreground ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        (name.trim()[0] || "?").toUpperCase()
      )}
    </span>
  );
}

/* ---------- right column ---------- */

function LivePreview({ form, media }: { form: Form; media: Media }) {
  const cover = media.screenshot[0] || splitList(form.images, /\n/).find(isValidUrl);
  const tags = splitList(form.tags).slice(0, 3);
  return (
    <section aria-label="Listing preview" className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Preview
      </div>
      {cover && isValidUrl(cover) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={cover}
          src={cover}
          alt=""
          className="aspect-[16/9] w-full border-b border-border bg-background object-cover"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
      <div className="bg-gradient-to-br from-primary/10 via-primary/[0.03] to-transparent p-4">
        <div className="flex items-start gap-3">
          <Logo url={form.app_url} logoUrl={media.logo[0]} name={form.title || "?"} className="h-12 w-12 rounded-lg text-base" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-foreground">{form.title || "Your app name"}</p>
            <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-muted-foreground">
              {form.tagline || "Your one-line pitch shows here."}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-foreground">{form.category}</span>
          {tags.map((tag) => (
            <span key={tag} className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function MyLaunches({
  apps,
  activeId,
  onContinue,
}: {
  apps: ShowcaseProject[];
  activeId?: string;
  onContinue: (app: ShowcaseProject) => void;
}) {
  if (!apps.length) return null;
  return (
    <section className="rounded-lg border border-border bg-card">
      <h2 className="border-b border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Your launches
      </h2>
      <ul>
        {apps.slice(0, 6).map((app) => (
          <li key={app.id} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
            <Logo url={app.app_url} logoUrl={app.logo_url} name={app.title} className="h-8 w-8 rounded-lg text-xs" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{app.title}</p>
              <p className={`text-xs ${isLaunchLive(app) ? "text-success" : "text-muted-foreground"}`}>
                {app.status === "queued" ? `Queued · ${formatLaunchDate(app.scheduled_at)}` : isLaunchLive(app) ? "Live" : app.status === "rejected" ? "Not approved" : "Draft"}
              </p>
            </div>
            <Link href={`/launches/${app.id}/edit`} className="text-xs text-muted-foreground hover:text-foreground">
              Edit
            </Link>
            {app.status === "rejected" ? null : isLaunchLive(app) ? (
              <Link href={`/launches/${app.id}`} className="text-xs font-medium text-foreground hover:text-primary">
                View
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onContinue(app)}
                disabled={app.id === activeId}
                className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 disabled:opacity-50"
              >
                {app.id === activeId ? "Open" : app.status === "queued" ? "Schedule" : "Finish"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function QueueStep({ app, onAnother }: { app: ShowcaseProject; onAnother: () => void }) {
  return (
    <section aria-labelledby="queued-launch" className="rounded-xl border border-border bg-card p-5 sm:p-7">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
        <CalendarCheck size={16} aria-hidden /> In the launch queue
      </div>
      <h1 id="queued-launch" className="mt-3 break-words font-sans text-2xl font-semibold tracking-tight">{app.title} is scheduled</h1>
      <p role="status" className="mt-3 text-[15px] font-medium">
        <time dateTime={app.scheduled_at ?? undefined}>{formatLaunchDate(app.scheduled_at)} at 00:00 UTC</time>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Your listing stays private until launch. You can edit it now, then share the public page from your dashboard when voting opens.
        {app.paid_listing ? " Your payment is confirmed. Your premium dofollow link goes live with your listing." : " The top three launches after seven days automatically earn a permanent dofollow link."}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard?tab=submissions" className="inline-flex min-h-11 items-center gap-2 rounded-lg cad-primary-action px-4 text-sm font-medium">
          View submissions <ArrowRight size={15} aria-hidden />
        </Link>
        <Link href={`/launches/${encodeURIComponent(app.id)}/edit`} className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-secondary">
          Edit listing
        </Link>
      </div>
      <button type="button" onClick={onAnother} className="mt-5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
        Submit another app
      </button>
    </section>
  );
}

// Legacy drafts still use their original badge-only completion path.

function BadgeStep({
  app, payment, refresh,
  onVerified,
}: {
  app: ShowcaseProject;
  payment?: string;
  refresh: () => void;
  onVerified: (app: ShowcaseProject) => void;
}) {
  const verify = useVerifyShowcaseBadge();
  const [badgePage, setBadgePage] = useState(app.badge_page_url || app.app_url || "");
  const [copied, setCopied] = useState(false);
  const [option, setOption] = useState<BadgeOption>(BADGE_OPTIONS[0]);
  const [format, setFormat] = useState<"html" | "markdown">("html");
  const snippet = badgeSnippet(app, option, format);
  // Ask before checking: most failed checks are a badge that isn't on the page yet.
  const [confirmOpen, setConfirmOpen] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    toast.success("Badge code copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = () => {
    const page = normalizeUrl(badgePage);
    if (!isValidUrl(page)) {
      toast.error("Enter the full URL of the page with the badge");
      return;
    }
    setConfirmOpen(false);
    verify.mutate(
      { slug: app.id, badge_page_url: page },
      {
        onSuccess: (updated) => {
          if (app.entry_required) track("launch_badge_verified");
          toast.success("Badge verified");
          onVerified(updated);
        },
        onError: (error) =>
          toast.error(errorDetail(error, "Badge not found yet. Check it is on the page, then try again.")),
      },
    );
  };

  return (
    <div className="mx-auto max-w-[640px]">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">Saved draft · {app.title}</p>
      <h1 className="mt-3 font-sans text-[28px] font-semibold tracking-tight text-foreground">Choose how to launch</h1>
      <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
        Your draft stays private until launch day. Voting opens Wednesday at 00:00 UTC and runs for seven days.
      </p>
      {payment === "cancelled" && <p className="mt-3 text-sm" role="status">Checkout cancelled. Your draft is saved.</p>}
      {app.entry_required && (payment === "success" ?
        <div className="mt-5 rounded-xl border border-border p-5 text-sm" role="status">
          Waiting for payment confirmation. Your launch will be scheduled automatically once confirmed.
          <button type="button" onClick={refresh} className="ml-2 underline">Check status</button>
        </div> :
        <section className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5 sm:p-6">
          <h2 className="font-sans text-lg font-semibold">Launch without a badge · ${LAUNCH_LINK_PRICE} once</h2>
          <p className="mb-4 mt-1 text-sm leading-6 text-muted-foreground">No website changes needed. Once payment is confirmed, {app.title} joins the next Wednesday queue with a premium dofollow link at publication. Votes decide the winners.</p>
          <LinkUpgradeDialog app={app} entry triggerLabel="Review paid launch" triggerClassName="inline-flex min-h-11 items-center gap-2 rounded-lg cad-primary-action px-4 text-sm font-medium" />
        </section>)}
      <div className="mt-6 rounded-[14px] border border-border p-5 sm:p-6">
        <h3 className="font-sans text-[17px] font-medium text-foreground">Add our badge · Free</h3>
        <p className="mt-1 text-sm text-muted-foreground">Publish the linked image on <span className="break-all">{app.app_url}</span> and verify it below. The top three launches earn a dofollow link when voting closes.</p>
        <div className="mt-6 space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2" role="radiogroup" aria-label="Badge style">
                {BADGE_OPTIONS.filter((b) => b.style === "launched").map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={item.id === option.id}
                    onClick={() => setOption(item)}
                    className={`rounded-[8px] border p-2 transition-colors ${item.id === option.id ? "border-primary" : "border-border hover:border-[var(--cad-line-hover)]"} ${item.theme === "dark" ? "bg-[#2a2622]" : "bg-[#f6f3ee]"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- live SVG badge preview */}
                    <img src={badgePath(app, item)} alt={item.label} width={154} height={38} className="h-[38px] w-[154px]" />
                  </button>
                ))}
              </div>
              <div className="flex gap-3 text-xs">
                {(["html", "markdown"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFormat(item)}
                    aria-pressed={format === item}
                    className={format === item ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}
                  >
                    {item === "html" ? "HTML" : "README"}
                  </button>
                ))}
              </div>
            </div>
            {/* The badge points at the maker's own launch page, which is also what verification checks for. */}
            <p className="mt-3 text-[12.5px] text-muted-foreground">
              This link opens your page from launch day onwards.{" "}
              <span className="break-all font-mono text-foreground">{listingUrl(app).replace(/^https:\/\/www\./, "")}</span>
            </p>
            <div className="relative mt-2">
              <pre className="whitespace-pre-wrap break-all rounded-[10px] bg-foreground/[0.06] p-3 pr-24 font-mono text-[11.5px] leading-5 text-muted-foreground">{snippet}</pre>
              <button
                type="button"
                onClick={copy}
                className="absolute right-2 top-2 inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:border-[var(--cad-line-hover)]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
          <p className="text-[13px] leading-5 text-muted-foreground">
            Paste the code on your site or README and publish it. Then enter that page below and we&apos;ll check it.
          </p>
          <Field label="Page with the badge" htmlFor="badge_page">
            <input
              id="badge_page"
              type="url"
              inputMode="url"
              value={badgePage}
              onChange={(event) => setBadgePage(event.target.value)}
              placeholder="https://yourapp.com"
              className={inputClass}
            />
          </Field>
          <button
            type="button"
            onClick={() => {
              if (!isValidUrl(normalizeUrl(badgePage))) {
                toast.error("Enter the full URL of the page with the badge");
                return;
              }
              setConfirmOpen(true);
            }}
            disabled={verify.isPending}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] cad-primary-action text-[15px] font-medium disabled:opacity-60"
          >
            {verify.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {verify.isPending ? "Checking your page..." : "Verify and join the queue"}
          </button>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-[440px]">
          <DialogTitle>Is the badge on your site?</DialogTitle>
          <DialogDescription className="text-[14px] leading-6">
            We&apos;ll look for it on <span className="break-all font-mono text-foreground">{normalizeUrl(badgePage)}</span>. It must link to{" "}
            <span className="font-mono text-foreground">claudeai.directory/launches/{app.id}</span>, and the page with it must be published.
          </DialogDescription>
          <a
            href={normalizeUrl(badgePage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-[13.5px] text-primary hover:underline"
          >
            Open the page to check
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-[10px] border border-border px-4 text-sm text-foreground hover:border-[var(--cad-line-hover)]"
            >
              Not yet
            </button>
            <button
              type="button"
              onClick={handleVerify}
              className="inline-flex h-10 items-center justify-center rounded-[10px] cad-primary-action px-4 text-sm font-medium"
            >
              Yes, it&apos;s added. Check now
            </button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

function ShareStep({ app, onAnother }: { app: ShowcaseProject; onAnother: () => void }) {
  const url = listingUrl(app);
  const text = `I just launched ${app.title} on Claude AI Directory. ${app.tagline || ""}`.trim();
  const shareOnX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const shareOnLinkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  };

  const button =
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-[var(--cad-line-hover)]";

  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-7">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-success/15 text-success">
        <Check className="h-5 w-5" />
      </span>
      <h2 className="mt-4 text-xl font-semibold text-foreground">{app.title} is live</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Share your listing with people who can try it, upvote it and leave feedback.
      </p>

      <div className="mt-5 flex items-center gap-2 rounded-lg border border-border bg-background p-1.5 pl-3.5">
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">{url}</span>
        <button type="button" onClick={copy} className="inline-flex h-8 items-center gap-1.5 rounded-md cad-primary-action px-3 text-xs font-medium">
          <Copy className="h-3.5 w-3.5" />
          Copy
        </button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <a href={shareOnX} target="_blank" rel="noopener noreferrer" className={button}>
          Share on X
        </a>
        <a href={shareOnLinkedIn} target="_blank" rel="noopener noreferrer" className={button}>
          <Linkedin className="h-4 w-4" />
          LinkedIn
        </a>
        <Link href={`/launches/${app.id}`} className={button}>
          View listing
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <button type="button" onClick={onAnother} className="mt-6 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
        Launch another app
      </button>
    </div>
  );
}

/* ---------- page ---------- */

export default function SubmitLaunchClient({
  finishSlug, payment,
  nextLaunchAt,
  countdown,
  members,
  guide,
}: {
  finishSlug?: string;
  payment?: string;
  nextLaunchAt?: string;
  countdown?: React.ReactNode;
  members?: React.ReactNode;
  guide?: React.ReactNode;
} = {}) {
  const { isAuthenticated, isLoading, user, viewOnly, viewExpired } = useAuth();
  const readOnly = viewOnly || viewExpired;
  const canLaunch = isAuthenticated && !readOnly;
  const submit = useSubmitShowcaseProject();
  const autofill = useLaunchAutofill();
  const aiDraft = useLaunchAiDraft();
  const { data: aiConfig } = useAiDraftConfig();
  const { data: myApps, isError: appsUnavailable, refetch: retryApps } = useMyShowcaseProjects({ enabled: !isLoading && canLaunch, confirming: payment === "success" ? finishSlug : undefined });

  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [step, setStep] = useState(0);
  const [issue, setIssue] = useState<ReviewIssue | null>(null);
  const previewing = step === PREVIEW;
  const fieldError = (field: string) => issue?.field === field && (
    <p role="alert" id="review-error" className="text-sm font-medium text-destructive">{issue.message}</p>
  );
  const fieldProps = (field: string) => ({
    required: true,
    "aria-invalid": issue?.field === field || undefined,
    "aria-describedby": issue?.field === field ? "review-error" : undefined,
  });
  const [finishDismissed, setFinishDismissed] = useState(false);
  // The website, reading it, then reviewing the filled-in form.
  const [stage, setStage] = useState<"url" | "reading" | "form">("url");
  const [activeApp, setActiveApp] = useState<ShowcaseProject | null>(null);
  const [lookup, setLookup] = useState<{ url: string; succeeded: boolean } | null>(null);
  const { data: uploadConfig } = useUploadConfig();
  const [media, setMedia] = useState<Media>({ logo: [], screenshot: [], video: [] });
  const [uploading, setUploading] = useState<Record<keyof Media, boolean>>({ logo: false, screenshot: false, video: false });
  const [mediaKey, setMediaKey] = useState(0);
  const anyUploading = Object.values(uploading).some(Boolean);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    if (issue?.field === key) setIssue(null);
    setForm((current) => ({ ...current, [key]: value }));
  };

  const apps = useMemo(() => {
    const list = myApps ?? [];
    // Show the app being worked on even before the list refetches.
    if (activeApp && !list.some((app) => app.id === activeApp.id)) return [activeApp, ...list];
    return list.map((app) => (app.id === activeApp?.id ? activeApp : app));
  }, [myApps, activeApp]);

  const fillFrom = (meta: LaunchAutofill) =>
    // Only fill empty fields: never overwrite what the creator typed.
    setForm((current) => ({
      ...current,
      title: current.title || meta.name || "",
      tagline: current.tagline || meta.tagline || "",
      description: current.description || meta.description || "",
      images: current.images || meta.image || "",
      twitter: current.twitter || meta.twitter || "",
    }));

  // The AI draft fills what is still empty (it runs alongside the meta-tag read).
  const fillFromDraft = (d: LaunchAiDraft) =>
    setForm((current) => ({
      ...current,
      title: current.title || d.name,
      tagline: d.tagline || current.tagline,
      description: d.description || current.description,
      category: d.category && CATEGORIES.includes(d.category) ? d.category : current.category,
      topics: current.topics.length ? current.topics : (d.topics ?? []).filter((t) => TOPICS.includes(t)),
      platforms: current.platforms.length ? current.platforms : d.platforms,
      tags: current.tags || d.tags.join(", "),
      use_cases: current.use_cases || d.use_cases.join("\n"),
      audience: current.audience || d.overview.audience,
      problem: current.problem || d.overview.problem,
      solution: current.solution || d.overview.solution,
      unique: current.unique || d.overview.unique,
      feedback_prompt: current.feedback_prompt || d.feedback_prompt,
      maker_comment: current.maker_comment || d.maker_comment,
    }));

  // Same shape as the AI draft, with the maker's name and role from their profile.
  const makerTemplate = (title: string, tagline: string) => {
    const first = user?.name && !user.name.includes("@") ? user.name.trim().split(/\s+/)[0] : user?.username;
    const role = user?.profession === "Other" ? user?.profession_detail : user?.profession;
    const hello = first ? `Hi everyone, I'm ${first}${role ? `, a ${role},` : ""} and I built ${title || "this"}.` : `Hi everyone, I built ${title || "this"}.`;
    const what = tagline ? `- ${tagline.replace(/[.!]*$/, "")}\n- ...` : "- ...\n- ...";
    return `${hello}\n\n**Why I built it**\n...\n\n**What it does**\n${what}\n\n**I'd love your feedback on**\n...`;
  };

  // A starting point for the maker's first comment; they edit it before submitting.
  const draftMakerComment = () =>
    setForm((current) =>
      current.maker_comment
        ? current
        : {
            ...current,
            maker_comment: makerTemplate(current.title, current.tagline),
          },
    );

  // URL entry prepares the review form. Only handleSubmit saves a private draft.
  const startFromUrl = async (raw: string) => {
    const url = normalizeUrl(raw);
    if (!isValidUrl(url)) {
      toast.error("That doesn't look like a website. Try something like yourapp.com");
      return;
    }
    setFinishDismissed(true);
    set("app_url", url);
    setStage("reading");
    track("launch_url_entered", {});
    // With AI on, the same "reading" screen also drafts the whole listing (about 10 seconds).
    const drafting = aiConfig?.enabled ? aiDraft.mutateAsync(url).catch(() => null) : Promise.resolve(null);
    const meta = await autofill.mutateAsync(url).catch(() => null);
    if (meta) fillFrom(meta);
    const draft = await drafting;
    if (draft) fillFromDraft(draft);
    setLookup({ url, succeeded: Boolean(meta || draft) });
    draftMakerComment();
    setStage("form");
  };

  const runAutofill = (raw: string, retry = false) => {
    const url = normalizeUrl(raw);
    if (!isValidUrl(url) || (!retry && url === lookup?.url) || autofill.isPending) return;
    autofill.mutate(url, {
      onSuccess: (meta) => {
        setLookup({ url, succeeded: true });
        fillFrom(meta);
      },
      // Auto-fill is a convenience: on any failure, the form just stays manual.
      onError: () => setLookup({ url, succeeded: false }),
    });
  };

  const navigate = (target: number, field?: string) => {
    if (submit.isPending) return;
    if (target === PREVIEW && (anyUploading || autofill.isPending)) {
      toast.error("Wait for uploads and auto-fill to finish.");
      return;
    }
    const problem = target >= step ? validateBefore(target, form) : null;
    setIssue(problem);
    setStep(problem?.step ?? target);
    requestAnimationFrame(() => {
      const element = document.getElementById(problem?.field ?? field ?? "review-heading");
      element?.focus({ preventScroll: true });
      element?.scrollIntoView({ block: problem || field ? "center" : "start" });
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canLaunch || submit.isPending) return;
    if (step < PREVIEW) {
      navigate(step + 1);
      return;
    }
    if (anyUploading || autofill.isPending || validateBefore(PREVIEW, form)) {
      navigate(PREVIEW);
      return;
    }
    submit.mutate(
      launchPayload(form, media),
      {
        onSuccess: (project) => {
          track("launch_submitted", { slug: project.id, category: form.category });
          setActiveApp(project);
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            toast.error(errorDetail(error, "A launch already uses this URL or name."), {
              description: <Link href="/dashboard?tab=submissions" target="_blank" rel="noopener" className="underline">View your submissions</Link>,
            });
            return;
          }
          toast.error(errorDetail(error, "Could not save your launch. Please try again."));
        },
      },
    );
  };

  const startOver = () => {
    setFinishDismissed(true);
    setForm(EMPTY_FORM);
    setStep(0);
    setIssue(null);
    setMedia({ logo: [], screenshot: [], video: [] });
    setUploading({ logo: false, screenshot: false, video: false });
    setMediaKey((key) => key + 1);
    setLookup(null);
    setActiveApp(null);
    setStage("url");
  };

  const continueApp = (app: ShowcaseProject) => {
    setActiveApp(app);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Restore the current server state when the owner revisits an old finish link.
  const finishApp = finishSlug && !finishDismissed ? apps.find((a) => a.id === finishSlug && a.status !== "rejected") : undefined;
  const shownApp = activeApp ?? finishApp;
  const openingSaved = Boolean(finishSlug) && !finishDismissed && (isLoading || (canLaunch && myApps === undefined && !appsUnavailable && stage === "url"));
  const showEntry = !openingSaved && (isLoading || !canLaunch || (!shownApp && stage === "url"));
  const focused = isAuthenticated && !shownApp && stage === "reading";
  const reviewing = !shownApp && stage === "form";
  const pendingDraft = shownApp?.status === "pending_badge";

  return (
      <main className="flex-1">
        <div className={`mx-auto px-4 pb-20 md:px-8 ${showEntry ? "max-w-[944px] pt-4 md:pt-5" : focused ? "max-w-[680px] pt-8 md:pt-12" : "max-w-[1080px] pt-8 md:pt-12"}`}>
          <Link href="/launches" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            App launches
          </Link>
          {openingSaved ? (
            <div className="flex justify-center py-24" aria-label="Loading your launch">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : showEntry ? (
            <>
              <LaunchEntry countdown={countdown} members={members} loading={isLoading} signedIn={isAuthenticated}
                readOnly={readOnly} initialUrl={form.app_url} onContinue={(url) => void startFromUrl(url)} onManual={(url) => {
                  setFinishDismissed(true);
                  set("app_url", normalizeUrl(url));
                  draftMakerComment();
                  setStage("form");
                }} />
              {canLaunch && appsUnavailable && (
                <p role="status" className="mt-5 text-sm text-muted-foreground">
                  Couldn’t load your saved launches. <button type="button" className="underline" onClick={() => void retryApps()}>Try again</button>
                </p>
              )}
              {canLaunch && apps.length > 0 && (
                <div className="mt-10">
                  <MyLaunches apps={apps} onContinue={continueApp} />
                </div>
              )}
              {guide}
            </>
          ) : (
            <>
              <div className={focused || pendingDraft || reviewing ? "mt-10" : "mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"}>
                <div className="min-w-0">
                  {shownApp?.status === "queued" ? (
                    <QueueStep app={shownApp} onAnother={startOver} />
                  ) : shownApp && isLaunchLive(shownApp) ? (
                    <ShareStep app={shownApp} onAnother={startOver} />
                  ) : shownApp ? (
                    <BadgeStep key={shownApp.id} app={shownApp} onVerified={setActiveApp}
                      payment={shownApp === finishApp ? payment : undefined} refresh={() => void retryApps()} />
                  ) : stage === "reading" ? (
                    <LaunchReading url={form.app_url} />
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className={styles.review} aria-labelledby="review-heading">
                      <h1 id="review-heading" tabIndex={-1} className="text-3xl font-semibold tracking-tight">
                        <span>Review your launch</span>
                        <span className="sr-only"> · Step {step + 1} of {STEPS.length}, {STEPS[step]}</span>
                      </h1>
                      <ReviewSteps current={step} onSelect={navigate} disabled={submit.isPending} />
                      <div className={styles.reviewLayout}>
                        <div className={styles.stage}>
                          <FormSection index={0} current={step}>
                            {lookup && <p role="status" className="text-sm text-muted-foreground">
                              {lookup.succeeded ? `Filled in from ${lookup.url}. Check the details before continuing.` : "We couldn't read that page, so fill in the details below."}
                            </p>}
                            <Field label="Your app's URL" htmlFor="app_url" required>
                              <div className="flex gap-2">
                                <input
                                  id="app_url" {...fieldProps("app_url")}
                                  type="url"
                                  inputMode="url"
                                  autoFocus
                                  value={form.app_url}
                                  onChange={(event) => set("app_url", event.target.value)}
                                  onBlur={(event) => runAutofill(event.target.value)}
                                  placeholder="https://yourapp.com"
                                  className={inputClass}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    runAutofill(form.app_url, true);
                                  }}
                                  aria-label="Auto-fill from website"
                                  disabled={autofill.isPending || !form.app_url.trim()}
                                  className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-[10px] bg-foreground/[0.06] px-4 text-sm font-medium text-foreground transition-colors hover:bg-foreground/[0.1] disabled:opacity-50"
                                >
                                  {autofill.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                                  <span className="hidden sm:inline">{autofill.isPending ? "Reading..." : "Auto-fill"}</span>
                                </button>
                              </div>
                              {autofill.isPending && <p className="text-xs text-muted-foreground" aria-live="polite">Reading your page...</p>}
                              {fieldError("app_url")}
                            </Field>

                            <div className="space-y-6">
                              <Field label="Name" htmlFor="title" required>
                                <input id="title" {...fieldProps("title")} value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={80} placeholder="Claude Desk" className={inputClass} />
                                {fieldError("title")}
                              </Field>
                              <Field label="One-line pitch" htmlFor="tagline" hint={`${form.tagline.length}/140`}>
                                <input id="tagline" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={140} placeholder="Turn customer notes into Claude workflows" className={inputClass} />
                              </Field>
                            </div>

                            <div className="space-y-1.5">
                              <p className="text-sm font-medium text-foreground">Type</p>
                              <ChipGroup label="Type" options={CATEGORIES} value={[form.category]} onToggle={(option) => set("category", option)} />
                            </div>
                            <div className="space-y-1.5">
                              <label htmlFor="topics" className="text-sm font-medium text-foreground">Topics <span className="font-normal text-muted-foreground">· up to 3</span></label>
                              <TopicSelect id="topics" value={form.topics} onChange={(t) => set("topics", t)} />
                            </div>

                            <Field label="What does it do?" htmlFor="description" required hint={`${form.description.length}/2000`}>
                              <textarea
                                id="description" {...fieldProps("description")}
                                value={form.description}
                                onChange={(e) => set("description", e.target.value)}
                                maxLength={2000}
                                rows={5}
                                placeholder="Who is it for, how does it use Claude, and what should people try first?"
                                className={textareaClass}
                              />
                              {fieldError("description")}
                            </Field>
                          </FormSection>

                          <FormSection index={1} current={step} optional>
                            {uploadConfig?.enabled && (
                              <div key={mediaKey} className="space-y-5 [overflow-wrap:normal]">
                                <MediaUpload
                                  kind="logo"
                                  max={1}
                                  limits={uploadConfig.limits.logo}
                                  label="Logo"
                                  hint="Square PNG, JPG or WEBP, up to 2 MB"
                                  onChange={(urls) => setMedia((m) => ({ ...m, logo: urls }))}
                                  onBusyChange={(busy) => setUploading((u) => ({ ...u, logo: busy }))}
                                />
                                <MediaUpload
                                  kind="screenshot"
                                  max={6}
                                  limits={uploadConfig.limits.screenshot}
                                  label="Screenshots"
                                  hint="Up to 6 at 5 MB each. First image is the cover."
                                  onChange={(urls) => setMedia((m) => ({ ...m, screenshot: urls }))}
                                  onBusyChange={(busy) => setUploading((u) => ({ ...u, screenshot: busy }))}
                                />
                              </div>
                            )}

                            {!uploadConfig?.enabled && (
                              <Field label="Screenshots" htmlFor="images" hint="Image URLs, one per line">
                                <textarea id="images" value={form.images} onChange={(e) => set("images", e.target.value)} rows={3} placeholder="https://yourapp.com/screenshot.png" className={textareaClass} />
                              </Field>
                            )}
                          </FormSection>

                          <FormSection index={2} current={step} title="Your first comment">
                            <Field label="Say hi as the maker" htmlFor="maker_comment" required hint={`${form.maker_comment.length}/2000`}>
                              <p className="text-xs leading-5 text-muted-foreground">
                                Posted on your launch page under your name, so visitors know you&apos;re around. Say why you built it and what
                                feedback you want. Write at least 20 characters and replace any ... placeholders.
                              </p>
                              <textarea
                                id="maker_comment" {...fieldProps("maker_comment")}
                                value={form.maker_comment}
                                onChange={(e) => set("maker_comment", e.target.value)}
                                maxLength={2000}
                                rows={6}
                                className={textareaClass}
                              />
                              {fieldError("maker_comment")}
                            </Field>
                            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
                              <input
                                type="checkbox"
                                checked={form.share_to_feed}
                                onChange={(e) => set("share_to_feed", e.target.checked)}
                                className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                              />
                              <span>
                                <span className="text-foreground">Also post it to the community feed</span>
                                <span className="block text-xs leading-5 text-muted-foreground">
                                  When your launch goes live, this comment is shared on the feed with a link to your launch page. More people see it.
                                </span>
                              </span>
                            </label>
                            <h2 className="border-t border-border pt-5 text-xl font-semibold tracking-tight">
                              Built with Claude <span className="ml-1 text-sm font-normal tracking-normal text-muted-foreground">Optional</span>
                            </h2>
                            <ClaudeBuildFields
                              value={form.claudeBuild}
                              onChange={(next) => set("claudeBuild", next)}
                              inputClass={inputClass}
                              textareaClass={textareaClass}
                            />
                          </FormSection>
                          {previewing && <FinalPreview draft={launchPayload(form, media)} onEdit={navigate} disabled={submit.isPending} />}
                          <div className={styles.reviewActions}>
                            {step > 0 && (
                              <button type="button" disabled={submit.isPending} onClick={() => navigate(step - 1)}>
                                <ArrowLeft size={16} aria-hidden /> Back
                              </button>
                            )}
                            <button type="submit" className="cad-primary-action"
                              disabled={submit.isPending || (step >= 1 && anyUploading) || (step >= PREVIEW - 1 && autofill.isPending)}>
                              {submit.isPending ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Submitting…</>
                                : step >= 1 && anyUploading ? "Uploading…"
                                : previewing ? "Continue to launch options"
                                : <>{step === PREVIEW - 1 ? "Preview launch" : "Next"} <ArrowRight size={16} aria-hidden /></>}
                            </button>
                          </div>
                          {previewing && <p className="mt-3 text-sm text-muted-foreground">
                            The next launch is {formatLaunchDate(nextLaunchAt)} at 00:00 UTC. You can edit your listing while you wait.
                          </p>}
                        </div>
                        <aside className="min-w-0 space-y-4">
                          {!previewing && <LivePreview form={form} media={media} />}
                          <LaunchPricing />
                        </aside>
                      </div>
                    </form>
                  )}
                </div>

                {shownApp && !pendingDraft && <aside className="space-y-4 lg:sticky lg:top-24">
                  <MyLaunches apps={apps} activeId={shownApp.id} onContinue={continueApp} />
                </aside>}
              </div>
            </>
          )}
        </div>
      </main>
  );
}
