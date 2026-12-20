"use client";

import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import type { Mode } from "@/data/website-designs/render";
import CopyButton from "../../web-design-systems/[slug]/CopyButton";
import type { Project, System } from "./TemplateViewer";
import shared from "../../web-design-systems/websites.module.css";
import styles from "./viewer.module.css";

export default function BuildDialog({
  project,
  systems,
  mode,
  download,
  onClose,
}: {
  project: Project;
  systems: System[];
  mode: Mode;
  download: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(project.system);
  const [brief, setBrief] = useState("");
  const [mcp, setMcp] = useState(false);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const system = systems.find((s) => s.slug === selected)!;
  const restyle = selected !== project.system;
  const command =
    "claude mcp add --transport http claude-directory " + window.location.origin + "/web-design-systems/mcp";
  const source = mcp
    ? `Use the Claude Directory MCP server to call get_web_template with slug "${project.slug}" and theme "${mode}". Read SKILL.md, DESIGN.md and index.html.`
    : `Read ${project.slug}/SKILL.md, DESIGN.md and index.html in the unzipped template folder.`;
  const tokens = ["Canvas", "Surface", "Text", "Secondary", "Border", "Accent", "On accent"];
  const style = restyle
    ? `Keep the template's functionality and adapt the presentation to ${system.brand} in ${mode} mode.
${tokens.map((token, i) => token + " " + system[mode][i]).join(", ")}.
Display font ${system.display}. Corner radius ${system.radius}px.
${system.rules.join("\n")}`
    : `Use the ${system.brand} design system in ${mode} mode.`;
  const prompt = `${source}

Adapt the ${project.title} template to my project and make it responsive. ${brief.trim() || "Ask about the audience, brand and primary action before making changes."}

${style}

Use my existing stack and branding. Preserve the interactive flows, replace sample data only with verified content, and label any remaining simulations. Follow the skill’s acceptance checks on mobile and desktop. Tell me what still needs a live service.`;
  return (
    <dialog
      className={styles.dialog}
      ref={dialog}
      onCancel={onClose}
      aria-labelledby="build-title"
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div>
        <div className={styles.row}>
          <h2 id="build-title">Build with Claude</h2>
          <button className={shared.icon} aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p>
          {project.title} · {project.example}
        </p>
        <div className={styles.tabs} role="group" aria-label="Setup method">
          <button aria-pressed={!mcp} onClick={() => setMcp(false)}>
            Download files
          </button>
          <button aria-pressed={mcp} onClick={() => setMcp(true)}>
            Connect via MCP
          </button>
        </div>
        {mcp ? (
          <>
            <p>
              Run once in your project terminal, then confirm the connection in Claude Code with{" "}
              <code>/mcp</code>.
            </p>
            <div className={styles.snippet}>
              <code>{command}</code>
              <CopyButton text={command} label="Copy command" iconOnly />
            </div>
          </>
        ) : (
          <>
            <p>
              Unzip the source into your project. Open that project in Claude Code and paste the prompt below.
            </p>
            <a className={shared.button} href={download} download>
              <Download size={15} /> Download source ZIP
            </a>
          </>
        )}
        <label>
          Design system
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {systems.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.brand}
                {s.slug === project.system ? " (original)" : ""}
              </option>
            ))}
          </select>
        </label>
        {restyle && (
          <p>The prompt asks Claude to adapt the style. The preview and source keep their original design.</p>
        )}
        <label>
          Your project <small>Optional</small>
          <textarea
            rows={2}
            value={brief}
            maxLength={1200}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="Describe your audience, product and goals…"
          />
        </label>
        <details>
          <summary>Review prompt</summary>
          <pre>{prompt}</pre>
        </details>
        <CopyButton key={prompt} className={shared.primary} label="Copy prompt" text={prompt} />
      </div>
    </dialog>
  );
}
