export const skillHosts = {
  claude: { name: "Claude Code", directory: ".claude/skills", guide: "https://code.claude.com/docs/en/skills" },
  codex: { name: "Codex", directory: ".agents/skills", guide: "https://developers.openai.com/codex/skills" },
  cursor: { name: "Cursor", directory: ".cursor/skills", guide: "https://cursor.com/docs/skills" },
} as const;

export type SkillHost = keyof typeof skillHosts;
export const hostIcons = { claude: "/studio/hosts/claudecode.svg", codex: "/studio/hosts/openai.svg", cursor: "/studio/hosts/cursor.svg" };
export function compatibleHosts(slug: string): SkillHost[] {
  return slug === "brand-mascot" ? ["codex"] : ["claude", "codex", "cursor"];
}
type RuntimeSkill = { slug: string; type: string; dependencies: string };
export type RuntimeTool = { name: string; kind: "image" | "code" | "browser" | "video" | "layers"; optional?: boolean };

// Use the reviewed package requirements, not output thumbnails, to identify
// runtimes. In particular, Character Studio renders geometry, not AI images.
export function skillRuntime(skill: RuntimeSkill) {
  const hosts = compatibleHosts(skill.slug);
  const optionalImageAgent = /optional image agent/i.test(skill.dependencies);
  const localArtwork = optionalImageAgent || skill.dependencies.includes("Local canvas editor") || ["youtube-chapter-guide", "video-thumbnail-studio", "poster-localizer", "release-change-cards", "shot-continuity-board"].includes(skill.slug);
  const images = skill.type === "Images" && skill.slug !== "dot-avatar-maker" && !localArtwork;
  const tools: RuntimeTool[] = [];
  const requirements = skill.dependencies;
  if (requirements.includes("HyperFrames")) tools.push({ name: "HyperFrames", kind: "layers" });
  if (optionalImageAgent) tools.push({ name: "Image-generation tool", kind: "image", optional: true });
  if (images) tools.push({ name: skill.slug === "brand-mascot" ? "Codex image generation" : "Image-generation tool", kind: "image" });
  if (/Python/i.test(requirements)) tools.push({ name: "Python", kind: "code" });
  if (requirements.includes("Manifold")) tools.push({ name: "Manifold", kind: "layers" });
  if (requirements.includes("Trimesh")) tools.push({ name: "Trimesh", kind: "layers" });
  if (requirements.includes("python-pptx")) tools.push({ name: "python-pptx", kind: "layers" });
  if (requirements.includes("Pillow")) tools.push({ name: "Pillow", kind: "image" });
  if (requirements.includes("ReportLab")) tools.push({ name: "ReportLab", kind: "layers" });
  if (requirements.includes("FFmpeg")) tools.push({ name: "FFmpeg", kind: "video" });
  if (/\bNode(?:\.js)?\b/i.test(requirements)) tools.push({ name: "Node.js", kind: "code", optional: requirements.includes("FAL") || requirements.includes("only when") });
  if (requirements.includes("FAL")) tools.push({ name: "FAL", kind: "image", optional: true });
  if (skill.slug === "launch-hero") tools.push({ name: "React", kind: "code" }, { name: "Framer Motion", kind: "layers" });
  if (skill.slug === "dot-avatar-maker") tools.push({ name: "Three.js", kind: "layers" });
  if (["3d-dialogue-explainer", "comedy-3d-explainer"].includes(skill.slug)) tools.push({ name: "Three.js", kind: "layers" }, { name: "Remotion", kind: "video" }, { name: "Voice API or supplied audio", kind: "video" });
  if (/Playwright/i.test(requirements)) tools.push({ name: "Playwright", kind: "code" });
  if (/browser|chrom(e|ium)/i.test(requirements)) tools.push({ name: "Browser", kind: "browser" });

  const generation = ["Your agent’s language model"];
  if (images) generation.push("Image generation");
  else if (skill.type === "Video") generation.push("Local video rendering");
  else if (skill.type === "3D Models") generation.push("Parametric generation");
  else if (localArtwork || skill.slug === "dot-avatar-maker") generation.push("Browser rendering");
  if (["3d-dialogue-explainer", "comedy-3d-explainer"].includes(skill.slug)) generation.push("Supplied audio or configured voice service");

  const note = optionalImageAgent
    ? "The editor and example images work offline. Generating new artwork is optional."
    : skill.slug === "brand-mascot"
    ? "Requires Codex with its built-in image-generation tool."
    : images
      ? "Connect an image-generation tool in your agent. Installing the skill does not add an image model."
      : "Uses the SKILL.md format in these apps. Your agent needs access to the tools below.";
  return { hosts, generation, tools, note };
}
