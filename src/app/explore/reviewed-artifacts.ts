import "server-only";

import { hiddenArtifactSlugs, hiddenSkillSlugs } from "@/data/catalog-visibility";

import { catalogOutputs, evaluatedSkills, mediaAsset, type CatalogOutput } from "@/data/studio/catalog";
import { skillRuntime } from "@/data/studio/runtime";
import { artifactExamples, type ArtifactExample, type ArtifactFormat } from "./artifacts";

type ReviewedSkill = (typeof evaluatedSkills)[number];

const shareImageSkills = new Set([
  "geometric-share-card",
  "bold-cutout-og",
  "calm-clay-og",
  "luminous-gradient-og",
  "product-interface-og",
]);
const backgroundSkills = new Set([
  "motion-seamless-patterns",
  "motion-orbital-particles",
]);
const launchSkills = new Set([
  "digital-product-preview-pack",
  "workflow-crew-launch",
  "objection-reversal-launch",
  "product-chapter-film",
  "motion-cinematic-launch",
  "motion-product-demo",
  "motion-kinetic-promo",
  "motion-rocket-launch",
  "motion-brush-reveal",
  "motion-pixel-promo",
  "motion-editorial-collage",
  "motion-interface-spotlight",
]);

function formatFor({ slug, type }: ReviewedSkill): ArtifactFormat | undefined {
  if (type === "Images") return shareImageSkills.has(slug) ? "og-images" : "images";
  if (type === "Slides") return "presentations";
  if (type === "Video" && backgroundSkills.has(slug)) return "backgrounds";
  if (type === "Video" && launchSkills.has(slug)) return "launch-videos";
  return undefined;
}

const publicMediaPath = /^\/studio\/media\/[a-z0-9]+\/[a-z0-9-]+\.(?:webp|mp4)$/;
const publicExamplePath = /^\/downloads\/studio-examples\/[a-z0-9-]+\/[a-z0-9]+\/[a-z0-9-]+\.(?:html|pptx)$/i;

function filesFor(output: CatalogOutput, skill: ReviewedSkill) {
  const posters = mediaAsset(output.assetId).files
    .filter((file) => file.mime === "image/webp" && publicMediaPath.test(file.url))
    .sort((first, second) => (second.width ?? 0) - (first.width ?? 0));
  const image = posters.find((file) => file.width === 960) ?? posters[0];
  const thumbnail = posters.find((file) => file.width === 480) ?? posters.at(-1);
  const clips = output.motionId
    ? mediaAsset(output.motionId).files.filter((file) => file.mime === "video/mp4" && publicMediaPath.test(file.url))
    : [];
  const fullFilm = clips.find((file) => file.role === "full");
  const deck = skill.slideDecks.find((item) => item.assetId === output.assetId);
  const documents = deck ? skill.documents.filter((item) =>
    item.label === deck.title &&
    item.href.startsWith(`/downloads/studio-examples/${skill.slug}/`) &&
    publicExamplePath.test(item.href) &&
    (item.format === "html" || item.format === "pptx") &&
    item.href.toLowerCase().endsWith(`.${item.format}`)
  ) : [];
  const html = documents.find((item) => item.format === "html");
  const downloads: NonNullable<ArtifactExample["downloads"]> = documents.map((file) => ({
    href: file.href,
    label: file.format === "html" ? "Editable HTML" : "PowerPoint",
    kind: "source",
  }));
  if (fullFilm) downloads.push({ href: fullFilm.url, label: "MP4", kind: "output" });
  return {
    image: image?.url,
    thumbnail: thumbnail?.url,
    video: (fullFilm ?? clips[0])?.url,
    preview: html ? { href: html.href, label: "Open slide deck" } : undefined,
    downloads: downloads.length ? downloads : undefined,
    deck,
  };
}

function recipeTools(skill: ReviewedSkill): string[] {
  const tools = skillRuntime(skill).tools.filter((tool) => !tool.optional).map((tool) => tool.name);
  if (skill.dependencies.includes("Remotion") && !tools.includes("Remotion")) tools.push("Remotion");
  return tools;
}

function catalogTags(output: CatalogOutput, skill: ReviewedSkill): string[] {
  const terms = [output.category, output.role, ...(output.tags ?? []), ...skill.tags];
  return [...new Set(terms.map((term) => term.trim()).filter(Boolean))].slice(0, 8);
}

const originalSkills = new Map(evaluatedSkills.filter((skill) => skill.original).map((skill) => [skill.slug, skill]));
const outputsById = new Map(catalogOutputs.map((output) => [output.id, output]));

function buildReviewedCatalogue(): ArtifactExample[] {
  const counts = new Map<string, number>();
  const selectedSlugs = new Set(artifactExamples.map((example) => example.slug));
  const selectedImages = new Set(artifactExamples.map((example) => example.image));
  const curated = artifactExamples.map((example) => {
    const output = outputsById.get(example.slug);
    const skill = output && originalSkills.get(output.skillSlug ?? output.id);
    if (!output || !skill) return example;
    counts.set(skill.slug, (counts.get(skill.slug) ?? 0) + 1);
    const { thumbnail, preview, downloads } = filesFor(output, skill);
    return {
      ...example,
      thumbnail: example.thumbnail ?? thumbnail,
      preview: example.preview ?? preview,
      downloads: example.downloads ?? downloads,
      tags: example.tags ?? catalogTags(output, skill),
    };
  });

  const reviewed: ArtifactExample[] = [];
  for (const output of catalogOutputs) {
    const skill = originalSkills.get(output.skillSlug ?? output.id);
    const format = skill && formatFor(skill);
    if (!skill || !format || selectedSlugs.has(output.id)) continue;
    if (output.href.split("?")[0] !== `/skills/${skill.slug}`) continue;
    const count = counts.get(skill.slug) ?? 0;
    const maxExamples = format === "backgrounds" || format === "og-images" ? 2 : 1;
    if (count >= maxExamples) continue;

    const { image, thumbnail, video, preview, downloads, deck } = filesFor(output, skill);
    if (!image || selectedImages.has(image)) continue;
    if (format === "presentations" && !deck) continue;
    if ((format === "launch-videos" || format === "backgrounds") && !video) continue;
    const example = skill.examples.find((item) => item.assetId === output.assetId);
    const recipe = example?.invocation?.trim() || skill.prompt.trim();
    if (!recipe) continue;

    reviewed.push({
      slug: output.id,
      title: output.name,
      description: example?.brief.trim() || deck?.brief.trim() || skill.description,
      format,
      image,
      thumbnail,
      video,
      preview,
      downloads,
      tags: catalogTags(output, skill),
      skillHref: output.href,
      recipe,
      tools: recipeTools(skill),
    });
    counts.set(skill.slug, count + 1);
    selectedSlugs.add(output.id);
    selectedImages.add(image);
  }
  return [...curated, ...reviewed].filter(example =>
    !hiddenArtifactSlugs.has(example.slug) &&
    !hiddenSkillSlugs.has(example.skillHref?.split("?")[0].split("/").pop() ?? "")
  );
}

export const allArtifactExamples = buildReviewedCatalogue();

export function hasSource(example: ArtifactExample) {
  return Boolean(example.downloads?.some(({ kind }) => kind === "source"));
}
