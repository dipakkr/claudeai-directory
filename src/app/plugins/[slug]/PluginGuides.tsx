import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { CopyButton } from "@/components/directory/detail";
import type { PluginPart } from "@/types";
import { TaskExample } from "./PluginExamples";
import HyperFramesGallery, { type VideoSkill } from "./HyperFramesGallery";

export async function workflowExample(slug: string) {
  if (slug === "superpowers") return <section>
    <h3 className="mb-3 text-lg font-semibold tracking-tight">Try Superpowers on a small change</h3>
    <TaskExample />
  </section>;
  if (slug !== "hyperframes") return null;
  const { catalogOutputs, evaluatedSkills, mediaAsset } = await import("@/data/studio/catalog");
  const { catalogCard } = await import("@/data/studio/catalog-page");
  const { default: downloads } = await import("@/data/studio/downloads.json");
  const available = new Set(downloads.map(item => item.slug));
  const videos: VideoSkill[] = [];
  for (const skill of evaluatedSkills) {
    if (skill.type !== "Video" || !skill.tags.includes("HyperFrames") || !available.has(skill.slug)) continue;
    const outputs = catalogOutputs.filter(item => item.skillSlug === skill.slug && item.output === "Video");
    const examples = skill.examples.flatMap(example => {
      const output = outputs.find(item => item.assetId === example.assetId && item.motionId === example.motionId);
      if (!output || !example.motionId) return [];
      const film = mediaAsset(example.motionId).files.find(f => f.role === "full" && f.mime === "video/mp4");
      const cover = mediaAsset(example.assetId).files.find(f => f.width === 960) ?? mediaAsset(example.assetId).files[0];
      if (!film?.duration || !cover) return [];
      return [{ id: example.assetId, href: output.href, title: example.title, poster: cover.url, src: film.url, seconds: film.duration }];
    });
    const primary = outputs.find(item => item.assetId === examples[0]?.id);
    if (primary) videos.push({
      slug: skill.slug, examples, card: { ...catalogCard(primary), exampleCount: examples.length },
    });
  }
  return videos.length ? <HyperFramesGallery key={slug} videos={videos} /> : null;
}

type Guide = { repo: string; groups: [string, [string, string, string][]][] };
const guides: Record<string, Guide> = {
  superpowers: {
    repo: "obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7",
    groups: [
      ["Plan a feature", [
        ["using-superpowers", "Choose a workflow", "Which Superpowers skills apply to adding a task filter? Explain the order before editing."],
        ["brainstorming", "Agree on the behavior", "Ask me one question at a time about hiding completed tasks. Compare two designs and wait for my choice."],
        ["writing-plans", "Turn a design into a plan", "Break the approved filter design into steps with file paths, tests and expected results."],
        ["using-git-worktrees", "Isolate a change", "Check my repository for its worktree conventions. Propose a separate branch and baseline test before creating anything."],
      ]],
      ["Build and debug", [
        ["test-driven-development", "Start with a failing test", "Write a test that clears the filter and expects the completed task to return. Show the failure before fixing it."],
        ["executing-plans", "Work through a plan", "Implement the first step of the approved plan, run its checks and report any blockers."],
        ["subagent-driven-development", "Split work into reviewed tasks", "Identify independent tasks in the plan and propose a spec check and code review for each."],
        ["dispatching-parallel-agents", "Investigate independent failures", "Check if the filter test and the export test fail independently. Define a separate investigation for each if so."],
        ["systematic-debugging", "Trace the cause of a bug", "Reproduce the missing completed task. Trace the list before and after filtering and identify where it changes."],
      ]],
      ["Review and finish", [
        ["requesting-code-review", "Review changes against the brief", "Review the filter diff against the approved design. Flag any path that mutates the saved list."],
        ["receiving-code-review", "Check a review suggestion", "A reviewer suggests storing a second task list. Check for stale state before changing the implementation."],
        ["verification-before-completion", "Show evidence for the fix", "Rerun the filter tests, including empty and all-complete lists. Show what passed and what you could not check."],
        ["finishing-a-development-branch", "Decide how to deliver", "Check the branch and tests. Summarize merge and pull request options and wait for my choice."],
        ["diagnosing-superpowers", "Inspect a missed step", "Review this session transcript. Find the first place implementation started before design approval."],
        ["writing-skills", "Capture a reusable workflow", "Draft a skill for checking reversible UI filters and propose a test case that would expose a missing step."],
      ]],
    ],
  },
  hyperframes: {
    repo: "heygen-com/hyperframes/blob/8d2b6e7bdc1c2c26d1abf64ef075c00a1bb230a2",
    groups: [
      ["Choose what to make", [
        ["hyperframes", "Pick a workflow", "Look at my brief and available assets. Recommend a HyperFrames workflow and list what is missing."],
        ["product-launch-video", "Demonstrate a product", "Turn my landing page and screen capture into a launch film. Show one problem, one action and the result."],
        ["pr-to-video", "Explain a pull request", "Compare the before and after recordings for this pull request. Highlight only the change supported by the diff."],
        ["faceless-explainer", "Illustrate an article", "Explain this article with three labeled diagrams and a short voiceover. Keep each claim tied to the source."],
        ["general-video", "Edit mixed footage", "Cut my event clips into a 30-second recap. Open on the finished project and end with a wide shot."],
        ["slideshow", "Build an interactive deck", "Create a keyboard-navigable deck with one slide per milestone and a final summary. Let me advance it manually."],
        ["remotion-to-hyperframes", "Port a composition", "Map my Remotion timeline to HyperFrames. Compare the first, middle and final frames with the original."],
      ]],
      ["Work with footage and audio", [
        ["figma", "Move between design frames", "Animate between these two Figma states. Keep the header fixed while the panel expands."],
        ["embedded-captions", "Set captions behind a speaker", "Place timed words behind my presenter. Keep faces clear and check the mask frame by frame."],
        ["talking-head-recut", "Add graphics to an interview", "Keep the recorded speech intact and add a diagram when the speaker describes the process."],
        ["music-to-video", "Cut to a soundtrack", "Map the beat of my music track and cut the supplied photos at each phrase change."],
        ["media-use", "Find the right footage", "Inspect my media folder and propose exact in and out points for three shots of the product."],
        ["hyperframes-audio", "Balance the mix", "Lower the music under narration and fade it back during pauses. Check the rendered audio for clipping."],
      ]],
      ["Design, animate and render", [
        ["motion-graphics", "Animate shapes and type", "Build a looping title with four changing shapes, one for each instrument in my recording."],
        ["hyperframes-creative", "Plan the visual direction", "Write a scene plan with a two-color palette, type scale and timing for an eight-bar loop."],
        ["hyperframes-animation", "Choreograph entrances", "Stagger the menu items, then move them together into the next shot. Test the transition while scrubbing."],
        ["hyperframes-keyframes", "Direct a camera move", "Push in on the selected row, hold it for two seconds and return to the original framing."],
        ["hyperframes-core", "Structure a composition", "Split my film into reusable scenes with explicit start times, lengths and a shared timeline."],
        ["hyperframes-registry", "Find a reusable component", "Search the registry for a progress bar that fits my composition. Show the options before installing."],
        ["hyperframes-studio", "Prepare an editable timeline", "Organize the scenes into labeled tracks and check title safe areas in Studio."],
        ["hyperframes-cli", "Verify and export", "Check this project, render a short preview and inspect the timing before exporting the full MP4."],
      ]],
    ],
  },
};

export function skillGuide(slug: string, parts?: PluginPart[]) {
  const guide = Object.hasOwn(guides, slug) ? guides[slug] : undefined;
  if (!guide || !parts?.length) return null;
  const listed = new Map(parts.map(part => [part.name, part]));
  const names = new Set(guide.groups.flatMap(([, rows]) => rows.map(([name]) => name)));
  // Keep the default directory list if upstream adds skills we haven't covered.
  if (parts.some(part => !names.has(part.name))) return null;
  return <div key={slug + "-skills"} className="space-y-6">
    <p className="text-sm text-muted-foreground">Choose a task for a starter prompt and the skill source from the marketplace version.</p>
    {guide.groups.map(([group, rows]) => {
      const matches = rows.filter(([name]) => listed.has(name));
      return matches.length > 0 && <section key={group}>
        <h3 className="mb-2 text-sm font-semibold">{group}</h3>
        <div className="divide-y divide-border rounded-xl border border-border">
          {matches.map(([name, label, prompt]) => {
            const part = listed.get(name);
            return <details key={name} className="group px-4">
              <summary className="flex cursor-pointer list-none items-center gap-3 py-3 hover:text-primary">
                <span className="flex flex-1 flex-wrap items-center justify-between gap-x-2 text-sm">
                  {label}<code className="text-xs text-muted-foreground">{name}</code>
                </span>
                <ChevronDown size={15} className="shrink-0 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="select-text text-sm leading-6 text-[var(--cad-desc)]">Use {name}. {prompt}</p>
              <div className="flex flex-wrap items-center gap-4 pb-4 pt-3 text-xs">
                <CopyButton text={"Use " + name + ". " + prompt} label="Copy prompt" />
                {part?.slug && <Link href={"/skills/" + part.slug} className="hover:underline">View skill</Link>}
                <a className="text-muted-foreground hover:underline" target="_blank" rel="noopener noreferrer"
                  href={"https://github.com/" + guide.repo + "/skills/" + name + "/SKILL.md"}>View source ↗</a>
              </div>
            </details>;
          })}
        </div>
      </section>;
    })}
  </div>;
}
