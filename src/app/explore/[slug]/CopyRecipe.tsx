"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy } from "lucide-react";
import styles from "./detail.module.css";

type Input = { label: string; placeholder: string };
const defaultInputs: Input[] = [
  { label: "Project brief", placeholder: "Who it’s for, what you want to make, and what material you have." },
];

export default function CopyRecipe({ recipe, inputs = defaultInputs }: {
  recipe: string;
  inputs?: Input[];
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ prompt: string; copied: boolean }>();
  const preview = useRef<HTMLDetailsElement>(null);
  const promptText = useRef<HTMLTextAreaElement>(null);
  const fields = inputs.length ? inputs : defaultInputs;
  const brief = fields.map(({ label, placeholder }) =>
    `${label}: ${answers[label]?.trim() || `[${placeholder}]`}`
  ).join("\n");
  const prompt = [
    "Create an original output for my project using the workflow below.",
    `## Project details\n${brief}`,
    `## Workflow\n${recipe}`,
    "Use the details and materials I provide. Flag any assumptions and ask me for inputs that are essential before continuing.",
  ].join("\n\n");
  const copied = result?.prompt === prompt && result.copied;
  const copyFailed = result?.prompt === prompt && !result.copied;

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setResult({ prompt, copied: true });
    } catch {
      setResult({ prompt, copied: false });
      if (preview.current) preview.current.open = true;
      promptText.current?.focus();
      promptText.current?.select();
    }
  }

  return (
    <>
      <div className={styles.briefFields}>
        {fields.map(({ label, placeholder }) => (
          <label key={label}>
            {label}
            <textarea
              rows={2}
              maxLength={1500}
              placeholder={placeholder}
              value={answers[label] ?? ""}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setAnswers((current) => ({ ...current, [label]: value }));
                setResult(undefined);
              }}
            />
          </label>
        ))}
      </div>
      <details ref={preview} className={styles.prompt}>
        <summary>Read the prompt <ChevronDown size={15} aria-hidden="true" /></summary>
        <textarea ref={promptText} aria-label="Prompt for Claude" value={prompt} readOnly rows={9} />
      </details>
      <div className={styles.copyActions}>
        <button type="button" onClick={copy}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copied ? "Copied" : "Copy prompt"}
        </button>
        <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">
          Open Claude <ArrowUpRight size={15} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p className={styles.copyHint}>Paste the prompt into Claude and attach your own reference material.</p>
      <span className={copyFailed ? styles.copyError : "sr-only"} role="status">
        {copied && "Prompt copied to the clipboard."}
        {copyFailed && "The prompt is selected. Copy it from the text field."}
      </span>
    </>
  );
}
