"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
  Tablet,
} from "lucide-react";
import type { Template } from "@/data/web-templates";
import type { TemplateFile } from "@/data/web-templates/files";
import type { TemplateSystem } from "@/data/web-templates/types";
import type { Mode } from "@/data/website-designs/render";
import BookmarkButton from "../../web-design-systems/BookmarkButton";
import CopyButton from "../../web-design-systems/[slug]/CopyButton";
import BuildDialog from "./BuildDialog";
import shared from "../../web-design-systems/websites.module.css";
import styles from "./viewer.module.css";

export type Project = Pick<
  Template,
  "slug" | "title" | "category" | "example" | "summary" | "components" | "tasks" | "integrations"
> & { system: string };
export type System = Pick<TemplateSystem, "slug" | "brand" | "light" | "dark" | "display" | "radius" | "rules">;
const views = ["Live preview", "Components", "Design system", "Code"] as const;
const devices = [
  ["Desktop", 1200, Monitor],
  ["Tablet", 768, Tablet],
  ["Mobile", 390, Smartphone],
] as const;
const filenames: TemplateFile[] = ["index.html", "SKILL.md", "DESIGN.md"];
const colors = ["Canvas", "Surface", "Text", "Secondary", "Border", "Accent", "On accent"];

function FileView({ url, name }: { url: string; name: string }) {
  const [text, setText] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    const request = new AbortController();
    fetch(url, { signal: request.signal })
      .then((r) => {
        if (!r.ok) throw Error("File unavailable");
        return r.text();
      })
      .then(setText)
      .catch(() => {
        if (!request.signal.aborted) setError(true);
      });
    return () => request.abort();
  }, [url]);
  return (
    <>
      <div className={styles.fileActions}>
        {text && <CopyButton label="Copy" description={"Copy " + name} text={text} />}
        <a className={shared.button} href={url} download>
          <Download size={14} /> Download {name}
        </a>
      </div>
      <pre tabIndex={0}>
        {error ? "Preview unavailable. Try downloading the file." : text || "Loading file…"}
      </pre>
    </>
  );
}

export default function TemplateViewer({ project, systems }: { project: Project; systems: System[] }) {
  const { slug, title, summary, components, integrations, tasks } = project;
  const system = systems.find((s) => s.slug === project.system)!;
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<(typeof views)[number]>("Live preview");
  const [device, setDevice] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const [mode, setMode] = useState<Mode>("light");
  const [region, setRegion] = useState(0);
  const [reload, setReload] = useState(0);
  const [full, setFull] = useState(false);
  const [build, setBuild] = useState(false);
  const [file, setFile] = useState<TemplateFile>("index.html");
  const activeWidth = device ?? (width && width < 600 ? 390 : 1200);
  const zoom = width ? Math.min(1, width / activeWidth) : 1;
  const isPreview = view === "Live preview" || view === "Components";
  const base = "/web-design/" + slug + "/";
  const url = (file: string) => base + file + "?theme=" + mode;
  const theme = mode === "dark" ? "light" : "dark";
  const selectedRegion = view === "Components" ? region : -1;

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setWidth(entry.contentRect.width);
    });
    resize.observe(stage.current!);
    function change() {
      setFull(document.fullscreenElement === viewer.current);
    }
    function escape(e: MessageEvent) {
      if (
        e.source === frame.current?.contentWindow &&
        e.data === "close-design-preview" &&
        document.fullscreenElement === viewer.current
      )
        void document.exitFullscreen();
    }
    document.addEventListener("fullscreenchange", change);
    window.addEventListener("message", escape);
    return () => {
      resize.disconnect();
      document.removeEventListener("fullscreenchange", change);
      window.removeEventListener("message", escape);
    };
  }, []);
  useEffect(() => {
    // The iframe has an opaque sandbox origin. No sensitive data crosses this channel.
    frame.current?.contentWindow?.postMessage({ region: selectedRegion, theme: mode }, "*");
  }, [mode, selectedRegion, activeWidth]);
  function expand() {
    if (full) return void document.exitFullscreen();
    const fallback = () => window.open(url("preview"), "_blank", "noopener,noreferrer");
    if (viewer.current?.requestFullscreen && document.fullscreenEnabled)
      void viewer.current.requestFullscreen().catch(fallback);
    else fallback();
  }
  return (
    <article className={styles.article}>
      <nav aria-label="Breadcrumb" className={shared.breadcrumbs}>
        <Link href="/web-design">Templates</Link>
        <ChevronRight size={13} />
        <Link href={`/web-design?category=${project.category}`}>{project.category}</Link>
        <ChevronRight size={13} />
        <span aria-current="page">{project.example}</span>
      </nav>
      <header className={styles.head}>
        <div>
          <h1>{title}</h1>
          <p>{summary}</p>
        </div>
        <div className={styles.tools}>
          <BookmarkButton slug={"template:" + slug} brand={title} label />
          <a href={url("source.zip")} download className={shared.button}>
            <Download size={15} />
            Download source
          </a>
          <button className={shared.primary} onClick={() => setBuild(true)}>
            Build with Claude <ArrowUpRight size={16} />
          </button>
        </div>
      </header>

      <div className={styles.viewer} ref={viewer}>
        <div className={styles.row}>
          <div className={styles.tabs} role="group" aria-label="Template sections">
            {views.map((v) => (
              <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
                {v}
              </button>
            ))}
          </div>
          <div className={styles.tools}>
            {isPreview && (
              <>
                {devices.map(([name, pixels, Icon]) => (
                  <button
                    key={name}
                    title={name}
                    aria-label={name + " preview"}
                    className={shared.icon}
                    aria-pressed={activeWidth === pixels}
                    onClick={() => setDevice(pixels)}
                  >
                    <Icon size={16} />
                  </button>
                ))}
                <i />
                <button
                  className={shared.icon}
                  aria-label="Reset preview"
                  title="Reset preview"
                  onClick={() => setReload((n) => n + 1)}
                >
                  <RotateCcw size={15} />
                </button>
              </>
            )}
            <button
              className={shared.icon}
              title={"Use " + theme + " theme"}
              aria-label={"Use " + theme + " theme"}
              onClick={() => setMode(theme)}
            >
              {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button
              className={shared.icon}
              title={full ? "Exit fullscreen" : "Fullscreen"}
              aria-label={full ? "Exit fullscreen" : "Fullscreen"}
              onClick={expand}
            >
              {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </div>

        <div className={styles.preview} hidden={!isPreview}>
          {view === "Components" && (
            <aside aria-label="Component list">
              {components.map((c, i) => (
                <button key={c.selector} onClick={() => setRegion(i)} aria-pressed={region === i}>
                  <strong>{c.name}</strong>
                  <span>{c.description}</span>
                </button>
              ))}
            </aside>
          )}
          <div className={styles.stage} ref={stage}>
            <iframe
              ref={frame}
              title={title + " interactive preview"}
              key={reload}
              src={base + "preview?embed=1"}
              sandbox="allow-scripts"
              onLoad={() =>
                frame.current?.contentWindow?.postMessage({ region: selectedRegion, theme: mode }, "*")
              }
              style={{
                width: activeWidth,
                height: 100 / zoom + "%",
                transform: `scale(${zoom})`,
                marginInline: -activeWidth / 2,
              }}
            />
          </div>
        </div>
        {view === "Design system" && (
          <div className={styles.system}>
            <div className={styles.row}>
              <h2>{system.brand}</h2>
              <Link href={"/web-design-systems/" + system.slug} className={shared.button}>
                Open system <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className={styles.colors}>
              {system[mode].map((hex, i) => (
                <div key={i}>
                  <i style={{ backgroundColor: hex }} />
                  <b>{colors[i]}</b>
                  <code>{hex}</code>
                </div>
              ))}
            </div>
            <p>
              {system.display} · {system.radius}px corner radius
            </p>
            <ul>
              {system.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <a className={shared.button} href={url("DESIGN.md")} download>
              <Download size={15} />
              Download DESIGN.md
            </a>
          </div>
        )}
        {view === "Code" && (
          <section className={styles.code}>
            <div className={styles.tabs} role="group" aria-label="Template files">
              {filenames.map((name) => (
                <button key={name} aria-pressed={file === name} onClick={() => setFile(name)}>
                  {name}
                </button>
              ))}
            </div>
            <FileView key={url(file)} name={file} url={url(file)} />
          </section>
        )}
      </div>
      <div className={styles.info}>
        <section>
          <h2>Try it in the preview</h2>
          <ol>
            {tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>Before going live</h2>
          <p>
            {slug === "shopify-storefront"
              ? "This HTML preview uses sample products. A Shopify store needs a Liquid theme and live catalog."
              : "This front-end demo uses sample data. Connect these services for production."}
          </p>
          <ul>
            {integrations.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Source files</h2>
          {filenames.map((name) => (
            <a key={name} href={url(name)} download>
              <Download size={14} />
              {name}
            </a>
          ))}
        </section>
      </div>
      <p className={styles.credit}>
        Original template by Claude AI Directory ·{" "}
        <Link href={"/web-design-systems/" + system.slug}>{system.brand} design system</Link>
        {slug === "photographer-portfolio" && (
          <>
            {" "}
            · Photographs by Ansel Adams,{" "}
            <a href="https://www.archives.gov/research/ansel-adams">National Archives</a>
          </>
        )}
        {project.category === "E-commerce" && " · AI-generated product imagery"}
      </p>
      {build && (
        <BuildDialog
          project={project}
          systems={systems}
          mode={mode}
          download={url("source.zip")}
          onClose={() => setBuild(false)}
        />
      )}
    </article>
  );
}
