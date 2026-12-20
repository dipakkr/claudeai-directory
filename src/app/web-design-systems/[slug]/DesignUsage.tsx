"use client";

import { useState, useSyncExternalStore } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Check, ChevronDown } from "lucide-react";
import type { Mode } from "@/data/website-designs/render";
import { websiteUsage } from "@/data/website-designs/usage";
import CopyButton from "./CopyButton";
import styles from "./usage.module.css";

const subscribe = () => () => {};
const getOrigin = () => window.location.origin;
const serverOrigin = () => process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";

function Snippet({ text, label }: { text: string; label: string }) {
  return <div className={styles.snippet}>
    <pre><code>{text}</code></pre>
    <CopyButton key={text} className={styles.copy} text={text} label="Copy" description={label} />
  </div>;
}

type Props = { slug: string; brand: string; mode: Mode; fullPrompt: string };

export default function DesignUsage({ slug, brand, mode, fullPrompt }: Props) {
  const origin = useSyncExternalStore(subscribe, getOrigin, serverOrigin);
  const local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(origin);
  const { setup, clients, endpoint, command, folder, apply, offline } = websiteUsage(origin, slug, brand, mode);
  const [copied, setCopied] = useState(false);
  const [reading, setReading] = useState(false);
  const [client, setClient] = useState<number | null>(null);
  const selected = client === null ? null : clients[client];

  return <div className={styles.usage}>
    <Tabs.Root className={styles.panel} defaultValue="mcp">
      <Tabs.List aria-label="How to use this design" className={styles.tabs}>
        <Tabs.Trigger value="mcp" id="usage-tab-mcp" aria-controls="usage-panel-mcp">
          MCP<span> · <span>With your </span>AI tool</span><small>New</small>
        </Tabs.Trigger>
        <Tabs.Trigger value="cli" id="usage-tab-cli" aria-controls="usage-panel-cli">
          CLI<span> · <span>With your </span>terminal</span>
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content className={styles.content} value="mcp" id="usage-panel-mcp" aria-labelledby="usage-tab-mcp">
        <h3><span>1.</span> Connect Claude AI Directory to your AI tool <span>(once)</span></h3>
        <ol className={styles.steps}>
          <li>
            <span className={styles.current} aria-hidden>{copied ? <Check size={16} /> : "1"}</span>
            <div>
              <h4>Copy the setup prompt</h4>
              <p>Connect to the library without an API key.</p>
              <div className={styles.controls}>
                <CopyButton text={setup} label="Copy prompt" className={styles.primary} onCopied={() => setCopied(true)} />
                <button className={styles.toggle} type="button" aria-expanded={reading} aria-controls="setup-prompt" onClick={() => setReading(!reading)}>
                  {reading ? "Hide prompt" : "Read prompt"} <ChevronDown size={15} aria-hidden />
                </button>
              </div>
              <pre className={styles.prompt} id="setup-prompt" hidden={!reading}>{setup}</pre>
            </div>
          </li>
          <li>
            <span className={copied ? styles.current : undefined} aria-hidden>2</span>
            <div>
              <h4>Paste it into your AI tool</h4>
              <p>{local ? "Keep the server running on this computer." : "Follow the instructions in your project."} Choose a tool below for manual setup.</p>
              <div className={styles.clients} role="group" aria-label="Manual setup by AI tool">
                {clients.map(({ name, icon }, i) => <button key={name} type="button" title={name} aria-label={name}
                  aria-pressed={client === i} aria-controls="manual-setup" onClick={() => setClient(client === i ? null : i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG logos */}
                  <img src={`/studio/hosts/${icon}.svg`} className={icon === "cursor" || icon === "openai" ? styles.mono : undefined} width={18} height={18} alt="" />
                </button>)}
              </div>
            </div>
          </li>
          <li>
            <span aria-hidden>3</span>
            <div>
              <h4>Check the connection</h4>
              <p>Your AI tool should find {brand} in the library.</p>
            </div>
          </li>
        </ol>
        <div className={styles.help}>
          <span><span className={styles.hint}>Need help? </span><button type="button" aria-expanded={!!selected} aria-controls="manual-setup" onClick={() => setClient(selected ? null : 0)}>
            {selected ? "Hide manual setup" : "Set it up by hand"}
          </button></span>
          <CopyButton key={mode} text={fullPrompt} label="Copy without MCP" description="Copy full prompt without MCP" className={styles.fallback} />
        </div>
        <div id="manual-setup" className={styles.manual} hidden={!selected}>
          {selected && <>
            <h4>{selected.name}</h4>
            <p>{selected.hint}</p>
            <Snippet text={selected.config} label={`Copy ${selected.name} setup`} />
            <p>For other clients, add this Streamable HTTP server{local ? " from the same computer" : ""}.</p>
            <Snippet text={endpoint} label="Copy MCP server URL" />
          </>}
        </div>
        <h3><span>2.</span> Then ask your AI tool</h3>
        <Snippet text={apply} label="Copy design request" />
      </Tabs.Content>
      <Tabs.Content className={styles.content} value="cli" id="usage-panel-cli" aria-labelledby="usage-tab-cli">
        <h3><span>1.</span> Download the {brand} design files</h3>
        <p>Run this in your project folder with curl on macOS or Linux. It creates <code>{folder}/</code> and stops if that folder already exists.</p>
        <Snippet text={command} label="Copy terminal command" />
        <p>Open <code>index.html</code> in a browser to see the {mode} theme. The layout rules and colors are in <code>DESIGN.md</code>.</p>
        <h3><span>2.</span> Then ask your AI tool</h3>
        <Snippet text={offline} label="Copy local design request" />
      </Tabs.Content>
    </Tabs.Root>
  </div>;
}
