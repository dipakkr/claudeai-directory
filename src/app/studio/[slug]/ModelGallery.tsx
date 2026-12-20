"use client";

import { useState } from "react";
import { Box, Download, ExternalLink } from "lucide-react";
import type { ModelExample, SkillExample } from "@/data/studio/catalog";
import { mediaImage, type StudioMedia } from "@/data/studio/media-types";
import { updateExample } from "./example-link";
import styles from "../model.module.css";

export default function ModelGallery({ media, examples, requests = [], initial }: { media: Record<string, StudioMedia>; examples: ModelExample[]; requests?: SkillExample[]; initial?: string }) {
  const [selected, setSelected] = useState(examples.find(item => item.assetId === initial) ?? examples[0]);
  const [view, setView] = useState<"model" | "film">("model");
  if (!selected) return null;
  const request = requests.find(item => item.assetId === selected.assetId);
  return <section className={styles.gallery} aria-label="Interactive 3D models">
    <div className={styles.heading}><Box size={18}/><strong>3D model preview</strong><span>Mesh checked</span></div>
    <div className={styles.tabs} role="group" aria-label="Choose a 3D model">
      {examples.map(example => <button key={example.assetId} type="button" aria-pressed={selected.assetId === example.assetId} onClick={() => { setSelected(example); updateExample(example.assetId); if (!example.turntableHref) setView("model"); }}>{example.title}</button>)}
    </div>
    {selected.turntableHref && <div className={styles.tabs} role="group" aria-label="Preview format">
      <button type="button" aria-pressed={view === "model"} onClick={() => setView("model")}>Interactive model</button>
      <button type="button" aria-pressed={view === "film"} onClick={() => setView("film")}>Turntable video</button>
    </div>}
    {view === "film" && selected.turntableHref ? <video key={selected.assetId} className={styles.film} src={selected.turntableHref} poster={mediaImage(media[selected.assetId]).url} controls loop muted playsInline preload="metadata" aria-label={`${selected.title} turntable video`}/> : <iframe key={selected.assetId} src={selected.previewHref} title={`${selected.title} interactive 3D preview`} sandbox="allow-scripts allow-downloads" className={styles.frame}/>}
    <div className={styles.info}><strong>{selected.title}</strong><span>{selected.dimensions}</span><a href={selected.previewHref} target="_blank" rel="noopener noreferrer">Open full preview <ExternalLink size={14}/></a></div>
    <div className={styles.downloads}>
      <a href={selected.threeMfHref} download><Download size={15}/> Download 3MF</a>
      <a href={selected.stlHref} download><Download size={15}/> Download STL</a>
      <a href={selected.parametersHref} download>Editable parameters</a>
      {selected.turntableHref && <a href={selected.turntableHref} download>Turntable MP4</a>}
    </div>
    {request && <details className={styles.request}><summary>Example request</summary><p>{request.invocation ?? request.brief}</p></details>}
    <p className={styles.note}>Real model files in millimeters. The preview shows the exported geometry. These examples have not been sliced or physically printed.</p>
  </section>;
}
