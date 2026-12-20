"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Mail, Megaphone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { DirectoryItem } from "@/lib/directory";
import shell from "@/components/directory/directory-shell.module.css";
import heroStyles from "@/components/directory/directory-hero.module.css";
import styles from "./mcp.module.css";

type Server = Pick<DirectoryItem, "name" | "href" | "iconUrl">;
const email = "hello@claudeai.directory";

export default function PromoteMcp({ servers }: { servers: Server[] }) {
  const [href, setHref] = useState("");
  const [task, setTask] = useState("");
  const [copied, setCopied] = useState<"ok" | "failed" | null>(null);
  const server = servers.find((item) => item.href === href);
  const subject = `MCP promotion inquiry — ${server?.name ?? ""}`;
  const body = [
    "Hi, I’d like to promote my MCP server in the strip above the directory listings.",
    `Listing: https://www.claudeai.directory${href}`,
    task.trim() && `Use case: ${task.trim()}`,
    "Could you share pricing and available dates?",
  ].filter(Boolean).join("\n\n");
  const draft = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(`To: ${email}\nSubject: ${subject}\n\n${body}`);
      setCopied("ok");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <Dialog onOpenChange={() => setCopied(null)}>
      <DialogTrigger className={heroStyles.secondary}>
        <Megaphone size={15} aria-hidden /> Promote your MCP
      </DialogTrigger>
      <DialogContent className={`${shell.tokens} ${styles.dialog}`}>
        <div>
          <DialogTitle className={styles.dialogTitle}>Promote your MCP</DialogTitle>
          <DialogDescription className={styles.explain}>
            Request a spot in the promoted strip above the server list. We’ll reply with pricing and available dates.
          </DialogDescription>
        </div>
        <div className={styles.field}>
          <label htmlFor="promote-mcp">Your server</label>
          <select id="promote-mcp" value={href} onChange={(e) => {
            setHref(e.target.value);
            setTask("");
            setCopied(null);
          }}>
            <option value="">Choose a listed server</option>
            {servers.map((item) => <option key={item.href} value={item.href}>{item.name}</option>)}
          </select>
          <p>Missing your server? <Link href="/submit?type=mcp">Submit it first <ArrowUpRight size={13} aria-hidden /></Link></p>
        </div>
        <div className={styles.field}>
          <label htmlFor="promote-task">What can people do with it? <span>Optional</span></label>
          <input id="promote-task" placeholder="e.g. Turn meeting notes into project tasks" maxLength={90} value={task} onChange={(e) => {
            setTask(e.target.value);
            setCopied(null);
          }} />
        </div>
        {server && (
          <div className={styles.preview}>
            {server.iconUrl?.startsWith("/logos/mcp/") ? (
              // eslint-disable-next-line @next/next/no-img-element -- small, local catalog logo
              <img src={server.iconUrl} alt="" width={36} height={36} />
            ) : <span>{server.name[0]}</span>}
            <div>
              <strong>{server.name}</strong> <small>Sponsored preview</small>
              {task.trim() && <p>{task}</p>}
            </div>
          </div>
        )}
        <div className={styles.footer}>
          <p role="status">{copied === "failed" ? "Copy unavailable. " : ""}Send your request to {email}</p>
          <div className={styles.actions}>
            <button type="button" disabled={!server} onClick={copyRequest}>
              {copied === "ok" ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              {copied === "ok" ? "Copied" : "Copy request"}
            </button>
            <a className={styles.primary} href={server ? draft : undefined} aria-disabled={!server}>
              <Mail size={15} aria-hidden /> Open email draft
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
