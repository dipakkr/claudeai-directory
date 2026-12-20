import { CopyButton } from "@/components/directory/detail";
import UserMarkdown from "@/components/shared/UserMarkdown";
import type { ShowcaseProject } from "@/types";
import { Chip, LaunchSection } from "./LaunchSection";
import styles from "./launch-claude.module.css";

// These are directory examples, never presented as the maker's own workflow.
function starterFor(project: ShowcaseProject, useCase?: string) {
  if (project.id === "creative-lounge") {
    return {
      title: "Plan a 30-second film",
      description: "Turn a short script into an editable shot list. Adjust each shot’s timing before handing the plan to your production team.",
      stack: ["Claude", "Artifacts"],
      prompt: [
        "Ask me for my script, then build an interactive shot planner for a 30-second film as a Claude artifact.",
        "For each shot, include the duration, framing, action, camera movement, sound and a visual prompt. Flag any continuity issues between shots.",
        "Let me reorder shots, edit durations and export a CSV. Show the running time and warn me if it goes over 30 seconds.",
      ].join("\n\n"),
    };
  }

  const task = (useCase || project.tagline || project.title).trim().replace(/\s+/g, " ").slice(0, 200);
  return {
    title: "Prototype one workflow",
    description: `Start with one task from ${project.title}. Use sample data to test the idea before connecting any services.`,
    stack: ["Claude Code", "Plan mode"],
    prompt: [
      `Help me prototype one feature inspired by ${JSON.stringify(project.title)}. Use this description as context only: ${JSON.stringify(task)}.`,
      "Ask me who will use it, what they provide and what a good result looks like. Then outline the smallest working version and wait for my feedback.",
      "After I approve the plan, build a local demo with sample data. Include an empty state, a failed request and one test for the main workflow.",
    ].join("\n\n"),
  };
}

export function LaunchClaudeSection({ project, useCase, reviewedHref }: { project: ShowcaseProject; useCase?: string; reviewedHref?: string }) {
  const story = project.built_with_claude?.trim();
  const makerPrompt = project.claude_prompt?.trim();
  const tools = [...new Set([...(project.claude_stack ?? []), ...(project.skills_used ?? [])]
    .map(name => name.trim()).filter(Boolean))];
  const hasMakerNotes = Boolean(story || tools.length || makerPrompt);
  const starter = starterFor(project, useCase);
  const prompt = makerPrompt || starter.prompt;
  const stack = hasMakerNotes ? tools : starter.stack;
  const heading = story ? "How the maker used Claude" : hasMakerNotes ? "From the maker" : starter.title;
  const wide = (story?.length ?? 0) > 500 || prompt.length > 800;

  return (
    <LaunchSection id="built-with-claude" title={hasMakerNotes ? "Built with Claude" : "Try it with Claude"}>
      <div className={styles.layout} data-wide={wide}>
        <div className={styles.notes}>
          <h3>
            {/* eslint-disable-next-line @next/next/no-img-element -- shared Claude mark */}
            <img src="/studio/hosts/claude-color.svg" width={21} height={21} alt="" />
            {heading}
          </h3>
          {story && <UserMarkdown compact reviewedHref={reviewedHref}>{story}</UserMarkdown>}
          {!hasMakerNotes && <p>{starter.description}</p>}
          {hasMakerNotes && !story && <p>{project.author_name || project.author_username || project.title}</p>}
          {stack.length > 0 && (
            <>
              <h4>{hasMakerNotes ? "Claude stack" : "Suggested Claude stack"}</h4>
              <ul>{stack.map(name => <li key={name}><Chip>{name}</Chip></li>)}</ul>
            </>
          )}
        </div>
        <div className={styles.prompt}>
          <div className={styles.toolbar}>
            <h3>{makerPrompt ? "Maker’s prompt" : "Suggested prompt"}</h3>
            <CopyButton text={prompt} label="Copy prompt" />
          </div>
          <pre>{prompt}</pre>
        </div>
      </div>
    </LaunchSection>
  );
}
