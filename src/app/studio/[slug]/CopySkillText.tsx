"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import styles from "../detail.module.css";

// Copy only the public example request or a clean link to the selected output.
// Account, return and checkout parameters belong to the current session.
export default function CopySkillText({ request }: { request?: string }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState("");
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const url = new URL(location.pathname, location.origin);
    const example = new URLSearchParams(location.search).get("example");
    if (example) url.searchParams.set("example", example);
    const value = request ?? url.href;
    try {
      await navigator.clipboard.writeText(value);
      setFallback("");
      setCopied(true);
    } catch {
      setFallback(value);
    }
  }

  const Icon = copied ? Check : request ? Copy : Link2;
  return <div className={styles.copyText}>
    <button type="button" onClick={copy} aria-live="polite">
      <Icon size={15} aria-hidden />{copied ? "Copied" : request ? "Copy request" : "Copy link"}
    </button>
    {fallback && <textarea aria-label={request ? "Copy example request" : "Copy link manually"} readOnly value={fallback}
      onFocus={event => event.currentTarget.select()} onBlur={() => setFallback("")} autoFocus />}
  </div>;
}
