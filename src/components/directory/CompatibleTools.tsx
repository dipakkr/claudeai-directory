import styles from "./compatible-tools.module.css";

const aiTools = [
  { label: "Claude Code", icon: "claude-color" },
  { label: "Cursor", icon: "cursor", monochrome: true },
  { label: "Codex", icon: "openai", monochrome: true },
  { label: "Gemini", icon: "gemini-color" },
];

export default function CompatibleTools({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? `${styles.compatibility} ${styles.compact}` : styles.compatibility}>
      <span className={compact ? "sr-only" : undefined}>Works with your AI tools</span>
      <ul aria-label="Supported AI tools">
        {aiTools.map(({ label, icon, monochrome }) => (
          <li key={label} title={label}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={monochrome ? styles.monochrome : undefined}
              src={`/studio/hosts/${icon}.svg`} width={16} height={16} alt="" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
      {!compact && <span>and other AI coding assistants</span>}
    </div>
  );
}
