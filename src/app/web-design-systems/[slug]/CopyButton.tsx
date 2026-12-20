"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "../websites.module.css";

export default function CopyButton({ text, label, className = styles.button, description, onCopied, iconOnly }: {
  text: string;
  label: string;
  className?: string;
  description?: string;
  iconOnly?: boolean;
  onCopied?: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (status !== "copied") return;
    const id = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(id);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      onCopied?.();
    } catch { setStatus("manual"); }
  }
  return <>
    <button type="button" className={className} onClick={copy} title={iconOnly ? label : undefined}
      aria-label={status === "copied" ? "Copied" : description ?? (iconOnly ? label : undefined)} aria-live="polite">
      {status === "copied" ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      {!iconOnly && (status === "copied" ? "Copied" : label)}
    </button>
    {status === "manual" && <textarea className={styles.manual} aria-label="Select and copy text" readOnly value={text}
      onFocus={event => event.target.select()} autoFocus onBlur={() => setStatus("idle")} />}
  </>;
}
