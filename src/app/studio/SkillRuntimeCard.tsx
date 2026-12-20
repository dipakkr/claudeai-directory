"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Code2, Film, Globe, ImageIcon, Info, Layers3 } from "lucide-react";
import { hostIcons, skillHosts, skillRuntime, type SkillHost } from "@/data/studio/runtime";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { track } from "@/lib/analytics";
import styles from "./runtime.module.css";

const toolIcons = { image: ImageIcon, code: Code2, browser: Globe, video: Film, layers: Layers3 };

export type RuntimeDetails = { slug: string; package: string; type: string; dependencies: string; costs: string };

type Props = {
  compact?: boolean;
  previewOnly?: boolean;
  skill: RuntimeDetails;
  setup?: { locked: boolean; host: SkillHost | null; select: (host: SkillHost | null) => void; download: ReactNode; command: string | null; prompt: ReactNode };
};

export default function SkillRuntimeCard({ skill, compact = false, previewOnly = false, setup }: Props) {
  const opener = useRef<HTMLElement | null>(null);
  const runtime = skillRuntime(skill);
  const [localHost, setLocalHost] = useState<SkillHost | null>(null);
  const selected = setup ? setup.host : localHost;
  const guide = selected ? skillHosts[selected] : null;
  const panelId = `install-guide-${skill.slug}`;
  function toggle(next: SkillHost | null) {
    if (setup) return setup.select(next);
    if (next && next !== localHost) track("skill_setup_opened", {
      resource_id: skill.slug, agent: next, action: localHost ? "switch" : "open", surface: "standalone_guide",
    });
    setLocalHost(next);
  }

  return <section className={`${styles.compatibility} ${compact ? styles.compact : ""}`} aria-label="Compatibility and tools">
    <div className={styles.card}>
    <dl className={styles.rows}>
      <div className={styles.hostRow}>
        <dt>{compact ? previewOnly || setup ? "Compatible agents" : "Installation guides" : "Runs in"}</dt>
        <dd>
          <div className={styles.hosts}>{runtime.hosts.map(id => <button key={id} id={`install-agent-${skill.slug}-${id}`} type="button" className={styles.host} onClick={() => toggle(id)} aria-label={`Install in ${skillHosts[id].name}`} aria-haspopup="dialog" aria-expanded={selected === id} aria-controls={guide ? panelId : undefined} title={skillHosts[id].name}>
            {/* Locally bundled vector brand marks do not need image optimization. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hostIcons[id]} width={30} height={30} alt=""/>
            {compact && skillHosts[id].name}
          </button>)}</div>
        </dd>
      </div>
      {!compact && <div>
        <dt>Install guides</dt>
        <dd className={styles.chips}>{runtime.hosts.map(id => <button key={id} type="button" className={styles.guideButton} aria-haspopup="dialog" aria-expanded={selected === id} aria-controls={guide ? panelId : undefined} onClick={() => toggle(id)}>{skillHosts[id].name}</button>)}</dd>
      </div>}
    </dl>
    <Dialog open={!!guide} onOpenChange={open => { if (!open) toggle(null); }}>
      {guide && <DialogContent id={panelId} className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl gap-5 overflow-y-auto overscroll-contain rounded-2xl p-5 text-foreground sm:rounded-2xl sm:p-7"
        onOpenAutoFocus={() => {
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={e => {
          e.preventDefault();
          opener.current?.focus({ preventScroll: true });
        }}>
        <div className="grid min-w-0 gap-2 pr-5">
          <DialogTitle className="font-sans text-2xl">Install in your agent</DialogTitle>
          <DialogDescription className="break-words">{skill.package}</DialogDescription>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl bg-muted p-1" role="group" aria-label="Choose your agent">
          {runtime.hosts.map(id => <button key={id} type="button" aria-pressed={selected === id} onClick={() => toggle(id)}
            className="flex min-h-10 flex-auto items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hostIcons[id]} className={id === "claude" ? "" : "dark:invert"} alt="" width={18} height={18}/>{skillHosts[id].name}
          </button>)}
        </div>
        <section className="min-w-0 space-y-2 text-sm">
          <h3 className="font-sans font-semibold">1. Get the ZIP</h3>
          <p className="text-muted-foreground [overflow-wrap:anywhere]">{previewOnly ? "This preview has no download. Use an existing ZIP if you have one." : setup?.locked ? "Get access on the skill page, then download the ZIP." : <>Save <code>{skill.slug}.zip</code> in Downloads.{setup?.prompt && " Leave it zipped."}</>}</p>
          <div className="flex flex-wrap items-center gap-2">{setup?.download}</div>
        </section>
        {setup?.prompt && <section className="min-w-0 space-y-2 text-sm">
          <h3 className="font-sans font-semibold">2. Paste this into {guide.name}</h3>
          <p className="text-muted-foreground">Open your project and use a chat with local file access.</p>
          {setup.prompt}
          {setup.command && selected && <TerminalCommand key={selected} command={setup.command} slug={skill.slug} agent={selected} />}
        </section>}
        <details open={!setup?.prompt} className="min-w-0 text-sm">
          <summary className="cursor-pointer font-medium">{setup?.prompt ? "Install manually" : "2. Place the skill in your project"}</summary>
          <p className="my-2">Unzip the file. Copy the entire skill folder into <code>{guide.directory}/</code> in the project. Check for this file.</p>
          <code className="block break-all rounded-lg bg-muted p-2">{guide.directory}/{skill.package}/SKILL.md</code>
        </details>
        <section className="min-w-0 space-y-2 border-t pt-4 text-sm [overflow-wrap:anywhere]">
          <h3 className="font-sans font-semibold">3. Start a new {guide.name} session</h3>
          <p>Ask {guide.name} to use <code>{skill.package}</code> with your brief.</p>
          <a className="inline-flex items-center gap-1 underline underline-offset-4" href={guide.guide} target="_blank" rel="noopener noreferrer">Official {guide.name} guide <ArrowUpRight size={14} aria-hidden="true"/></a>
        </section>
      </DialogContent>}
    </Dialog>
    {!compact && <dl className={styles.rows}>
      <div>
        <dt><span>Generates with</span><details className={styles.help}><summary aria-label="About generation methods"><Info size={14}/></summary><p>Your agent’s language model follows the skill and prepares the content or code. Images and rendered files use the tools listed here.</p></details></dt>
        <dd className={styles.chips}>{runtime.generation.map(name => <span className={styles.chip} key={name}>{name === "Image generation" && <ImageIcon size={15} aria-hidden="true"/>}{name === "Local video rendering" && <Film size={15} aria-hidden="true"/>}{name}</span>)}</dd>
      </div>
    </dl>}
    </div>
    <details className={styles.requirements}>
      <summary>Tools, requirements &amp; costs <ChevronDown size={14} aria-hidden="true"/></summary>
      <p className={styles.note}>{runtime.note}</p>
      <dl>{compact && <div><dt>Generates with</dt><dd>{runtime.generation.join(", ")}</dd></div>}<div><dt>Uses tools</dt><dd className={styles.chips}>{runtime.tools.length ? runtime.tools.map(tool => {
        const Icon = toolIcons[tool.kind];
        return <span className={styles.chip} key={tool.name}><Icon size={15} aria-hidden="true"/>{tool.name}{tool.optional && <small>optional</small>}</span>;
      }) : "Your agent’s built-in tools"}</dd></div><div><dt>You’ll need</dt><dd>{skill.dependencies}</dd></div><div><dt>Outside costs</dt><dd>{skill.costs}</dd></div></dl>
    </details>
  </section>;
}

function TerminalCommand({ command, slug, agent }: { command: string; slug: string; agent: SkillHost }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      track("skill_setup_copied", { resource_id: slug, agent, method: "terminal", surface: "install_dialog", kind: "skill" });
      setFeedback("Copied");
    } catch { setFeedback("Select the command to copy it manually."); }
  }
  return <details className="pt-2">
    <summary className="cursor-pointer font-medium">Use a terminal instead</summary>
    <p className="my-2">Run from your project root on macOS or Linux with Python 3. The command checks the ZIP and stops if the folder already exists.</p>
    <code className="block max-h-32 select-all overflow-auto break-all rounded-lg bg-muted p-3 text-xs">{command}</code>
    <button className="min-h-10 underline underline-offset-4" type="button" onClick={copy}>Copy command</button> <span role="status">{feedback}</span>
  </details>;
}
