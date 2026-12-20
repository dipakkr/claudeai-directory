"use client";

import { Check } from "lucide-react";
import type { ShowcaseProject } from "@/types";

const SUGGESTIONS = ["Claude Code", "Claude API", "Claude.ai", "MCP", "Skills", "Artifacts"];
const MAX_TOOLS = 12;

function uniqueTools(entries: string[]) {
  const tools = new Map<string, string>();
  for (const entry of entries) {
    const tool = entry.trim();
    if (tool && !tools.has(tool.toLowerCase())) tools.set(tool.toLowerCase(), tool);
  }
  return [...tools.values()];
}

export function claudeBuildDraft(app: Pick<ShowcaseProject, "built_with_claude" | "claude_stack" | "claude_prompt">) {
  return {
    story: app.built_with_claude ?? "",
    tools: uniqueTools(app.claude_stack ?? []),
    custom: "",
    prompt: app.claude_prompt ?? "",
  };
}

export const EMPTY_CLAUDE_BUILD = claudeBuildDraft({});
type ClaudeBuild = ReturnType<typeof claudeBuildDraft>;

export function claudeBuildPayload(value: ClaudeBuild) {
  return {
    built_with_claude: value.story.trim(),
    // Include a final typed tool even when the maker goes straight to Save.
    claude_stack: uniqueTools([...value.tools, value.custom]).slice(0, MAX_TOOLS),
    claude_prompt: value.prompt.trim(),
  };
}

export function ClaudeBuildFields({ value, onChange, inputClass, textareaClass }: {
  value: ClaudeBuild;
  onChange: (next: ClaudeBuild) => void;
  inputClass: string;
  textareaClass: string;
}) {
  const tools = claudeBuildPayload(value).claude_stack;
  const selected = new Set(value.tools.map((tool) => tool.toLowerCase()));
  const addTool = () => onChange({ ...value, tools, custom: "" });
  const labelClass = "mb-2 flex items-baseline justify-between gap-3 text-sm font-medium text-foreground";
  const countClass = "text-xs font-normal tabular-nums text-muted-foreground";

  return (
    <div className="space-y-5">
      <p id="claude-visibility" className="text-sm leading-5 text-muted-foreground">
        These answers are optional and public. Leave out API keys, private links and customer data.
      </p>
      <div>
        <label htmlFor="built_with_claude" className={labelClass}>
          How did you use Claude?
          <span className={countClass}>{value.story.length}/2000</span>
        </label>
        <textarea
          id="built_with_claude"
          rows={3}
          maxLength={2000}
          value={value.story}
          onChange={(e) => onChange({ ...value, story: e.target.value })}
          placeholder="What did you ask Claude to do, and what did you change after reviewing its work?"
          className={textareaClass}
        />
      </div>
      <div>
        <label htmlFor="claude_stack" className={labelClass}>
          What was in your Claude stack?
          <span className={countClass}>{tools.length}/{MAX_TOOLS}</span>
        </label>
        <div className="mb-3 flex flex-wrap gap-2">
          {uniqueTools([...SUGGESTIONS, ...value.tools]).map((tool) => {
            const key = tool.toLowerCase();
            const active = selected.has(key);
            const pending = value.custom.trim().toLowerCase() === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                disabled={!active && !pending && tools.length >= MAX_TOOLS}
                onClick={() => onChange({
                  ...value,
                  tools: active ? value.tools.filter((item) => item.toLowerCase() !== key) : [...value.tools, tool],
                  custom: pending ? "" : value.custom,
                })}
                className={`inline-flex min-h-8 max-w-full items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                  active ? "border-foreground bg-foreground text-background" : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && <Check className="size-3 shrink-0" aria-hidden />}
                <span className="break-all">{tool}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <input
            id="claude_stack"
            maxLength={80}
            disabled={value.tools.length >= MAX_TOOLS}
            value={value.custom}
            onChange={(e) => onChange({ ...value, custom: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                addTool();
              }
            }}
            placeholder="Add a model, skill or MCP server"
            className={`${inputClass} min-w-0 disabled:opacity-50`}
          />
          <button
            type="button"
            onClick={addTool}
            disabled={!value.custom.trim()}
            className="shrink-0 rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>
      <div>
        <label htmlFor="claude_prompt" className={labelClass}>
          Which prompt can others try?
          <span className={countClass}>{value.prompt.length}/4000</span>
        </label>
        <textarea
          id="claude_prompt"
          aria-describedby="claude-visibility"
          rows={4}
          maxLength={4000}
          value={value.prompt}
          onChange={(e) => onChange({ ...value, prompt: e.target.value })}
          placeholder="Paste a prompt that worked well. Replace project specifics with [placeholders] so others can reuse it."
          className={`${textareaClass} font-mono`}
        />
      </div>
    </div>
  );
}
