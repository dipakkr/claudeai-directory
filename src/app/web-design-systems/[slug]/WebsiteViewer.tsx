"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUpRight, ChevronRight, Download, Monitor, Moon, Smartphone, Sun } from "lucide-react";
import type { WebsiteDesign } from "@/data/website-designs/types";
import type { Catalog } from "@/data/website-designs";
import { defaultMode, designFile, websiteHtml } from "@/data/website-designs/render";
import CopyButton from "./CopyButton";
import DesignDetails from "./DesignDetails";
import DesignUsage from "./DesignUsage";
import BookmarkButton from "../BookmarkButton";
import styles from "../websites.module.css";

const views = ["Preview", "DESIGN.md", "index.html"] as const;
type View = typeof views[number];

export default function WebsiteViewer({ design, catalog = "web-design-systems" }: { design: WebsiteDesign; catalog?: Catalog }) {
  const apps = catalog === "apps";
  const { slug, brand, summary, example } = design;
  const [mode, setMode] = useState(defaultMode(slug));
  const [mobile, setMobile] = useState(false);
  const [view, setView] = useState<View>("Preview");
  const preview = view === "Preview";
  const file = view === "index.html" ? view : "DESIGN.md";
  const theme = mode === "dark" ? "light" : "dark";
  const md = designFile(design, mode);
  const html = websiteHtml(design, mode);
  const url = (name: string) => `/${catalog}/${slug}/${name}?theme=${mode}`;
  const prompt = `Build a responsive ${apps ? "web app" : "website"} for my project using the design rules below. Use the supplied index.html as the working layout and interaction reference. First ask for any missing product details, target audience and primary action. Keep my own branding and content, implement the interactions, then verify the page on mobile and desktop.\n\n${md}\n## index.html\n\n${html}`;

  return <article className={styles.detail}>
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <Link href={`/${catalog}`}>{apps ? "App Design" : "Web Design Systems"}</Link><ChevronRight size={13} aria-hidden />
      <span aria-current="page">{brand}</span>
    </nav>
    <div className={styles.title}>
      <div><h1>{brand} <span>Design System</span></h1><p>{summary}</p></div>
      <div className={styles.actions}>
        {apps ? <>
          <BookmarkButton brand={brand} slug={slug} label />
          <CopyButton key={file + mode} text={file === "index.html" ? html : md} label={`Copy ${file}`} />
          <a className={styles.primary} href={url("index.html")} download><Download size={15} aria-hidden /> Download app</a>
        </> : <>
          <a className={`${styles.inline} ${styles.filesJump}`} href="#design-details">Files <ArrowDown size={14} aria-hidden /></a>
          <a className={styles.button} href="#preview" onClick={() => setView("Preview")}>Live preview <ArrowDown size={14} aria-hidden /></a>
        </>}
      </div>
    </div>
    {!apps && <section id="usage" className={styles.workspace} aria-labelledby="usage-title">
      <h2 id="usage-title">Usage</h2>
      <DesignUsage brand={brand} slug={slug} mode={mode} fullPrompt={prompt} />
      <DesignDetails design={design} mode={mode} onModeChange={setMode} md={md} html={html} url={url} />
    </section>}
    <div id={apps ? undefined : "preview"} className={styles.viewer}>
      <div className={styles.toolbar}>
        <div className={styles.tabs} role="group" aria-label="Design files">
          {views.map(name => <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>)}
        </div>
        <div className={styles.tools}>
          {preview && <div className={styles.devices}>
            <button className={styles.icon} title="Full width" aria-label="Full width" aria-pressed={!mobile} onClick={() => setMobile(false)}><Monitor size={16} /></button>
            <button className={styles.icon} title="Mobile preview" aria-label="Mobile preview" aria-pressed={mobile} onClick={() => setMobile(true)}><Smartphone size={16} /></button>
          </div>}
          <button className={styles.icon} title={`Use ${theme} design`} aria-label={`Use ${theme} design`} onClick={() => setMode(theme)}>
            {mode === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          {preview && <a className={styles.icon} href={url("preview")} target="_blank" rel="noopener noreferrer" title="Open in new tab" aria-label={apps ? "Open app in new tab" : "Open website in new tab"}><ArrowUpRight size={18} /></a>}
          {apps && <a className={styles.inline} href={url("DESIGN.md")} download><Download size={14} aria-hidden /> DESIGN.md</a>}
          {!apps && !preview && <CopyButton key={file + mode} className={styles.inline} text={file === "index.html" ? html : md} label={`Copy ${file}`} />}
        </div>
      </div>
      <div className={styles.stage} data-mobile={preview && mobile}>
        {preview ? <iframe title={`${example} live preview`} src={url("preview")} sandbox="allow-scripts" />
          : <pre key={view} tabIndex={0} aria-label={file}><code>{file === "index.html" ? html : md}</code></pre>}
      </div>
    </div>
    {apps && <section className={styles.guide}>
      <div>
        <h2>Use this design with Claude</h2>
        <p>Paste the prompt into Claude and describe your project. It includes the design rules and full source for {example}. To try it offline, download the app and open <code>index.html</code>.</p>
      </div>
      <CopyButton key={mode} text={prompt} label="Copy prompt" />
    </section>}
    {apps && <p className={styles.credit}>An independent design study inspired by {brand}. {example} is a fictional example.</p>}
  </article>;
}
