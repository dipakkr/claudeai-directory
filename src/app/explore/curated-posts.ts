// Fixed editorial order. The title and cover belong to the linked X Article.
// Keep status IDs as strings, since they exceed JavaScript's safe integer range.
export const curatedPosts = [
  {
    href: "https://x.com/trq212/status/2080710971228918066",
    title: "The new rules of context engineering for Claude 5 models",
    cover: "HOAmor3boAAvXUp", date: "2026-07-24",
    summary: "What the Claude Code team learned by cutting back its system prompt.",
  },
  {
    href: "https://x.com/trq212/status/2061907337154367865",
    title: "A harness for every task: dynamic workflows in Claude Code",
    cover: "HJ0q6o6aYAEM_ej", date: "2026-06-02",
    summary: "How Claude Code builds a custom workflow around the task you give it.",
  },
  {
    href: "https://x.com/trq212/status/2033949937936085378",
    title: "Lessons from Building Claude Code: How We Use Skills",
    cover: "HDl2jn9a0AAZkyz", date: "2026-03-17",
    summary: "Practical lessons from writing and sharing skills across a team.",
  },
  {
    href: "https://x.com/trq212/status/2017350486756888917",
    title: "How we use Claude Code in Slack",
    cover: "G_8P3i7bEAAwIdf", date: "2026-01-30",
    summary: "How people at Anthropic use Claude Code to answer questions in Slack.",
  },
  {
    href: "https://x.com/ClaudeDevs/status/2097369738968195513",
    title: "Reducing cost and improving performance with Claude Platform",
    cover: "HRO06PRa4AEZKJW", date: "2026-09-08",
    summary: "Where to look for savings in prompt caching, instructions and effort settings.",
  },
  {
    href: "https://x.com/ClaudeDevs/status/2074208949205881033",
    title: "Getting started with loops",
    cover: "HMkRVmsaEAA3Dl5", date: "2026-07-06",
    summary: "How to give a coding agent a goal, a way to check its work and a stopping point.",
  },
] as const;
