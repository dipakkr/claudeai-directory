"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { CopyButton } from "@/components/directory/detail";

function Prompt({ text }: { text: string }) {
  return <div className="rounded-xl border border-border bg-card p-4">
    <div className="mb-2 flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-muted-foreground">Try in Claude Code</span>
      <CopyButton key={text} text={text} label="Copy prompt" />
    </div>
    <p className="select-text text-sm leading-6">{text}</p>
  </div>;
}

const tasks = [
  { label: "Choose a launch date", done: true },
  { label: "Record the product demo", done: false },
  { label: "Write the release notes", done: false },
];

const steps = [
  ["Design", "Keep completed tasks in the list and add a reversible filter. Approve this behavior before coding."],
  ["Test", "Start with three tasks. Hide completed tasks and expect two. Clear the filter and expect the original three in order."],
  ["Implement", "Derive the visible rows from the original list. Keep the filter state separate from the saved tasks."],
  ["Verify", "Run the regression test and check the all-complete case. Ask for the command, its result and any remaining gaps."],
];

export function TaskExample() {
  const [hide, setHide] = useState(false);
  const visible = hide ? tasks.filter(task => !task.done) : tasks;
  return <div className="space-y-5">
    <p className="text-sm leading-6 text-muted-foreground">Try this sample task filter. Then ask Superpowers to build it in a test project using a design, a failing test and a small code change.</p>
    <div className="rounded-2xl bg-[#efe9da] p-4 text-[#27231e] sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold tracking-tight">Launch checklist</h3>
        <button type="button" onClick={() => setHide(!hide)} className="rounded-full bg-[#28231d] px-4 py-2 text-sm text-white hover:bg-[#463c33]">
          {hide ? "Show all tasks" : "Hide completed"}
        </button>
      </div>
      <ul className="divide-y divide-black/10 rounded-xl bg-[#fffcf5] px-4 text-sm">
        {visible.map(task => <li key={task.label} className="flex items-center gap-3 py-3">
          <span className={"grid size-5 shrink-0 place-content-center rounded-md " + (task.done ? "bg-[#ba4e26] text-white" : "border border-black/30")}>
            {task.done && <Check size={14} aria-hidden/>}<span className="sr-only">{task.done ? "Complete" : "Open"}</span>
          </span>
          <span className={task.done ? "text-[#70685e] line-through" : ""}>{task.label}</span>
        </li>)}
      </ul>
      <p className="mt-3 text-xs" role="status">{visible.length} of {tasks.length} tasks visible · {hide ? "1 completed task hidden" : "All tasks shown"}</p>
    </div>
    <Prompt text="Use Superpowers to add a Hide completed filter to my task list. Ask about edge cases, show me the design and wait for approval. Then write a plan and a failing test for hiding and restoring tasks without losing data. Make the smallest fix and show the test results." />
    <ol className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {steps.map(([label, body], i) => <li key={label}>
        <h3 className="mb-1 text-sm font-semibold"><span className="mr-2 font-mono text-primary">0{i + 1}</span>{label}</h3>
        <p className="text-sm leading-6 text-muted-foreground">{body}</p>
      </li>)}
    </ol>
    <p className="text-sm"><a href="#install" className="underline underline-offset-4">Install Superpowers</a> · <Link href="/claude-code-commands" className="underline underline-offset-4">Claude Code commands</Link></p>
  </div>;
}
