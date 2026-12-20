import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, Download, FileCode, FileText, Moon, Sun, X } from "lucide-react";
import type { Mode } from "@/data/website-designs/render";
import type { WebsiteDesign } from "@/data/website-designs/types";
import shell from "@/components/directory/directory-shell.module.css";
import BookmarkButton from "../BookmarkButton";
import CopyButton from "./CopyButton";
import shared from "../websites.module.css";
import styles from "./details.module.css";

const colorNames = ["Background", "Surface", "Text", "Secondary text", "Border", "Accent", "Button text"];

type Props = {
  design: WebsiteDesign;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  md: string;
  html: string;
  url: (name: string) => string;
};

function ThemeSwitch({ mode, onModeChange }: Pick<Props, "mode" | "onModeChange">) {
  return <div className={styles.modes} role="group" aria-label="Design theme">
    <button type="button" aria-pressed={mode === "light"} onClick={() => onModeChange("light")}><Sun size={14} aria-hidden /> Light</button>
    <button type="button" aria-pressed={mode === "dark"} onClick={() => onModeChange("dark")}><Moon size={14} aria-hidden /> Dark</button>
  </div>;
}

export default function DesignDetails({ design, mode, onModeChange, md, html, url }: Props) {
  const [selected, setSelected] = useState(5);
  const palette = design[mode];
  const hex = palette[selected];
  const font = design.display.split(",")[0].replaceAll('"', "").replace("-apple-system", "System sans");
  const encoder = new TextEncoder();
  const files = [
    { name: "DESIGN.md", content: md, bytes: encoder.encode(md).length, Icon: FileText },
    { name: "index.html", content: html, bytes: encoder.encode(html).length, Icon: FileCode },
  ];
  const total = files.reduce((sum, file) => sum + file.bytes, 0);

  return <aside className={styles.details} id="design-details" aria-label="Design files and details">
    <Popover.Root>
      <Popover.Anchor asChild>
        <div className={styles.actions}>
          <BookmarkButton brand={design.brand} slug={design.slug} label />
          <Popover.Trigger className={shared.button} aria-controls="design-downloads"><Download size={16} aria-hidden /> Download</Popover.Trigger>
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content id="design-downloads" className={`${shell.tokens} ${styles.downloads}`} aria-label="Download files" align="end" sideOffset={8} collisionPadding={12}>
          <div className={styles.row}>
            <h3>Download files</h3>
            <Popover.Close className={shared.icon} aria-label="Close downloads"><X size={16} aria-hidden /></Popover.Close>
          </div>
          <div className={styles.row}>
            <span>Theme</span>
            <ThemeSwitch mode={mode} onModeChange={onModeChange} />
          </div>
          {files.map(({ name, content, bytes, Icon }) => (
            <div className={styles.file} key={name}>
              <Icon size={17} aria-hidden />
              <div>{name}<small>{(bytes / 1000).toFixed(1)} KB</small></div>
              <CopyButton key={mode} className={shared.icon} text={content} label={`Copy ${name}`} iconOnly />
              <a className={shared.icon} href={url(name)} download aria-label={`Download ${name}`} title={`Download ${name}`}>
                <Download size={16} aria-hidden />
              </a>
            </div>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
    <details className={styles.metadata}>
      <summary>
        <span><b>{files.length}</b> files</span>
        <span><b>{(total / 1000).toFixed(1)}</b> KB</span>
        <span className={styles.toggle}>Design details <ChevronDown size={14} aria-hidden /></span>
      </summary>
      <div className={styles.colors}>
        <div className={styles.row}>
          <h3>Color palette</h3>
          <ThemeSwitch mode={mode} onModeChange={onModeChange} />
        </div>
        <div className={styles.palette} role="group" aria-label="Select a color">
          {palette.map((color, index) => (
            <button key={colorNames[index]} type="button" style={{ backgroundColor: color }}
              title={`${colorNames[index]} ${color}`} aria-pressed={index === selected} onClick={() => setSelected(index)}>
              {index === selected && <Check size={15} aria-hidden />}
            </button>
          ))}
        </div>
        <div className={styles.colorValue}>
          <span>{colorNames[selected]}</span><code>{hex}</code>
          <CopyButton key={hex} className={shared.icon} text={hex} label={`Copy ${hex}`} iconOnly />
        </div>
      </div>
      <div className={styles.specs}>
        <dl>
          <div><dt>Heading font</dt><dd style={{ fontFamily: design.display, fontWeight: design.weight }}>{font}</dd></div>
          <div><dt>Corner radius</dt><dd>{design.radius}px</dd></div>
        </dl>
        <details>
          <summary>Layout rules <span>{design.rules.length}</span><ChevronDown size={15} aria-hidden /></summary>
          <ol>{design.rules.map(rule => <li key={rule}>{rule}</li>)}</ol>
        </details>
      </div>
    </details>
    <p className={styles.note}>{design.original ? "An original system by Claude AI Directory." : `An independent design study inspired by ${design.brand}.`} {design.example} is a fictional example.</p>
  </aside>;
}
