"use client";

import { useEffect, useState, type ReactNode, type Ref } from "react";
import * as Tabs from "@radix-ui/react-tabs";

export default function PluginTabs({
  name, description, examples, included, skillCount, installation, installTab,
}: {
  name: string;
  description: string;
  examples: ReactNode;
  included: ReactNode;
  skillCount?: number;
  installation: ReactNode;
  installTab: Ref<HTMLButtonElement>;
}) {
  const includedId = skillCount ? "skills" : "inside";
  const tabs = [
    ...(examples ? [{ id: "first-workflow", label: "Examples", content: examples }] : []),
    ...(included ? [{ id: includedId, label: skillCount ? "Included plugin skills" : "What’s inside", content: included }] : []),
    { id: "install", label: "Installation Guide", content: installation },
  ];
  const first = tabs[0].id;
  const [active, setActive] = useState(first);
  const hasIncluded = Boolean(included);

  useEffect(() => {
    // Older plugin pages linked directly to individual component groups.
    let frame = 0;
    function syncHash() {
      const hash = window.location.hash.slice(1);
      const component = ["mcp", "agents", "commands", "hooks"].includes(hash);
      const inside = hasIncluded && (component || hash === "inside" || hash === "skills");
      setActive(hash === "install" ? "install" : inside ? includedId : first);
      cancelAnimationFrame(frame);
      if (inside && component) {
        frame = requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
      }
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", syncHash);
    };
  }, [first, hasIncluded, includedId]);

  function select(value: string) {
    setActive(value);
    // Preserve direct links without adding a history entry for every arrow key.
    if (window.location.hash !== "#" + value) window.history.replaceState(null, "", "#" + value);
  }

  return (
    <div className="@container">
      {description && <p className="max-w-[68ch] text-base leading-7 text-foreground/90">{description}</p>}
      <Tabs.Root className="mt-6" value={active} onValueChange={select}>
        <Tabs.List aria-label={name} className="flex justify-between gap-2 border-b border-border @[490px]:justify-start @[490px]:gap-7">
          {tabs.map(tab => (
            <Tabs.Trigger
              key={tab.id}
              value={tab.id}
              ref={tab.id === "install" ? installTab : undefined}
              className="-mb-px flex min-h-12 min-w-0 scroll-mt-24 cursor-pointer items-center justify-center gap-2 border-b-2 border-transparent py-2 text-center text-[13px] font-medium leading-5 text-muted-foreground hover:text-foreground focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary data-[state=active]:border-primary data-[state=active]:text-foreground @[490px]:text-sm"
            >
              <span id={tab.id} className="scroll-mt-28 text-balance">{tab.label}</span>
              {tab.id === "skills" && <span className="hidden rounded-md bg-foreground/[0.07] px-1.5 font-mono text-xs leading-5 tabular-nums @[330px]:inline">{skillCount}</span>}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {tabs.map(tab => (
          <Tabs.Content key={tab.id} value={tab.id} forceMount hidden={active !== tab.id}
            className="mt-6 rounded-md focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <h2 className="sr-only">{tab.label}</h2>
            {tab.content}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}
