"use client";

import { useId, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Download, Moon, Sun } from "lucide-react";
import { formatLaunchWeek } from "@/lib/launch-weeks";
import type { ShowcaseProject } from "@/types";

type BadgeTheme = "light" | "dark";
type EmbedFormat = "HTML" | "Markdown";
type BadgeProps = { app: ShowcaseProject; rank: 1 | 2 | 3 };

// Embed codes must work on a maker's website, including when copied from a local preview.
const SITE = "https://www.claudeai.directory";

export function weeklyBadgeLinks({ app, rank }: BadgeProps, theme: BadgeTheme) {
  const slug = encodeURIComponent(app.id).replaceAll("(", "%28").replaceAll(")", "%29");
  const image = `/badge/${slug}?style=weekly&theme=${theme}`;
  const launch = `${SITE}/launches/${slug}`;
  const alt = `Built with Claude · Weekly launch #${rank} on Claude AI Directory · ${formatLaunchWeek(app.launch_week ?? "")}`;
  return {
    image,
    alt,
    HTML: `<a href="${launch}"><img src="${SITE}${image.replaceAll("&", "&amp;")}" alt="${alt}" width="288" height="80" /></a>`,
    Markdown: `[![${alt}](${SITE}${image})](${launch})`,
  };
}

const toggle = "inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm";
const controls = "flex flex-wrap items-center justify-between gap-3";

export function WeeklyLaunchBadge({ app, rank }: BadgeProps) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<BadgeTheme>("dark");
  const [format, setFormat] = useState<EmbedFormat>("HTML");
  const [result, setResult] = useState<"copied" | "manual" | null>(null);
  const editorId = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const badge = weeklyBadgeLinks({ app, rank }, theme);
  const code = badge[format];

  async function copyCode() {
    const input = field.current;
    try {
      await navigator.clipboard.writeText(code);
      if (input?.value === code) setResult("copied");
    } catch {
      if (input?.value !== code) return;
      input.focus();
      input.select();
      setResult("manual");
    }
  }

  return (
    <div className="w-full min-w-0 rounded-lg border border-border bg-background p-3 sm:ml-14 sm:w-[calc(100%-3.5rem)]">
      <div className={controls}>
        {/* eslint-disable-next-line @next/next/no-img-element -- This is the same SVG makers will embed. */}
        <img src={badge.image} width={288} height={80} alt={badge.alt} className="h-auto w-[230px] max-w-full" />
        <button type="button" aria-controls={editorId} aria-expanded={open}
          onClick={() => { setOpen(!open); setResult(null); }}
          className="group inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3 text-[13px] font-medium hover:bg-card">
          Feature your badge <ChevronDown size={15} aria-hidden className="group-aria-expanded:rotate-180" />
        </button>
      </div>

      <div id={editorId} hidden={!open} className="mt-3 space-y-3 border-t border-border pt-3">
        <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          Add this badge to your website or README. It links to {app.title} on Claude AI Directory.
        </p>
        <div className={controls}>
          <div role="group" aria-label="Badge theme" className="flex rounded-lg border border-border p-0.5">
            {(["light", "dark"] as const).map(option => (
              <button key={option} type="button" aria-pressed={theme === option} className={toggle}
                onClick={() => { setTheme(option); setResult(null); }}>
                {option === "light" ? <><Sun size={14} aria-hidden />Light</> : <><Moon size={14} aria-hidden />Dark</>}
              </button>
            ))}
          </div>
          <a href={badge.image + "&download=1"} download className="inline-flex min-h-9 items-center gap-1.5 text-[13px] font-medium hover:text-primary">
            <Download size={15} aria-hidden /> Download SVG
          </a>
        </div>
        <div className={controls}>
          <div role="group" aria-label="Embed format" className="flex rounded-lg border border-border p-0.5">
            {(["HTML", "Markdown"] as const).map(option => (
              <button key={option} type="button" aria-pressed={format === option} className={toggle}
                onClick={() => { setFormat(option); setResult(null); }}>{option}</button>
            ))}
          </div>
          <button type="button" onClick={copyCode} className="cad-primary-action inline-flex min-h-10 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium">
            {result === "copied" ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />} Copy {format}
          </button>
        </div>
        <textarea ref={field} readOnly aria-label={`${format} badge code`} rows={4} value={code}
          onFocus={(event) => event.currentTarget.select()}
          className="block w-full resize-y rounded-md border border-border bg-card p-3 font-mono text-xs leading-5" />
        <p role="status" className="text-[13px] text-muted-foreground empty:sr-only">
          {result === "copied" && `${format} copied.`}
          {result === "manual" && "Clipboard unavailable. Copy the selected code manually."}
        </p>
      </div>
    </div>
  );
}
