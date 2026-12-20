import { hiddenArtifactSlugs, hiddenSkillSlugs } from "../catalog-visibility";

import manifest from "./media.json";
import editions from "./edition-catalog.json";
import additionOrder from "./catalog-order.json";

import { type StudioMedia } from "./media-types";
export { mediaImage } from "./media-types";
export type { MediaFile, StudioMedia } from "./media-types";
export const mediaAssets: (StudioMedia & { skill: string })[] = manifest.assets;
const mediaById = new Map(mediaAssets.map(asset => [asset.id, asset]));
export function mediaAsset(id: string): StudioMedia {
  const asset = mediaById.get(id);
  if (!asset) throw new Error(`Missing reviewed Studio media: ${id}`);
  return asset;
}

export type CatalogOutput = {
  id: string; name: string; category: string; palette: string; role: string;
  output: "Web" | "Images" | "Slides" | "Video" | "3D Models"; skill: string; publisher: string;
  href: string; addedOrder?: number; assetId: string; motionId?: string; skillSlug?: string; tags?: string[];
};
export type SkillExample = { title: string; brief: string; usage: string; assetId: string; invocation?: string; motionId?: string; gifHref?: string; emailGifHref?: string };
export type SlideDeck = { title: string; brief: string; assetId: string; slides: string[] };
export type ModelExample = { title: string; assetId: string; previewHref: string; stlHref: string; threeMfHref: string; parametersHref: string; turntableHref?: string; dimensions: string };
export type SkillDocument = Readonly<{ label: string; href: string; format: "page" | "long" | "pdf" | "html" | "pptx"; pages: number }>;
type SkillExtension = { tags?: string[]; relatedSlugs?: string[]; sourceLabel?: string; reviewedAt?: string; usage?: string; original?: boolean; examples?: SkillExample[]; documents?: readonly SkillDocument[]; modelExamples?: ModelExample[]; slideDecks?: SlideDeck[] };
const availableMedia = new Set(mediaAssets.map(asset => asset.id));
export const evaluatedSkills = editions.skills.filter(skill =>
  !hiddenSkillSlugs.has(skill.slug) && skill.assets.every(id => availableMedia.has(id))
).map(skill => {
  const extra = skill as typeof skill & SkillExtension;
  const heldDecks = (extra.slideDecks ?? []).filter(deck => hiddenArtifactSlugs.has(deck.assetId));
  const heldAssets = new Set(heldDecks.flatMap(deck => [deck.assetId, ...deck.slides]));
  const heldTitles = new Set(heldDecks.map(deck => deck.title));
  const heldDirections = new Set(heldDecks.map(deck => deck.brief.split(" · ")[0]));
  const documents: readonly SkillDocument[] = (extra.documents ?? []).filter(document => !heldTitles.has(document.label));
  const examples: SkillExample[] = (extra.examples ?? []).filter(example => !heldAssets.has(example.assetId));
  const slideDecks: SlideDeck[] = (extra.slideDecks ?? []).filter(deck => !heldAssets.has(deck.assetId) && deck.slides.length > 0 && deck.slides.every(id => availableMedia.has(id)));
  const assets = skill.assets.filter(id => !heldAssets.has(id));
  const tags = (extra.tags ?? []).filter(tag => !heldDirections.has(tag));
  // Presentation copy describes the visible, deliverable examples, not held source.
  const listing = heldDecks.length && skill.slug === "product-launch-deck" ? {
    story: "Two original visual directions: Library Pop and Coastal Rhythm. Each has its own typography, image treatment and page rhythm. Supply your own brief, brand and evidence to create a fresh deck.",
    deliverables: skill.deliverables.map(text => text.replace("Three complete example decks", "Two complete example decks")),
    checks: skill.checks.map(text => text.replace("Three complete example briefs", "Two complete example briefs")),
  } : {};
  return {...skill, ...listing, assets, tags, relatedSlugs:extra.relatedSlugs ?? [], sourceLabel:extra.sourceLabel ?? "Skillry · Claude Directory edition", reviewedAt:extra.reviewedAt ?? "2026-10-28", usage:extra.usage ?? "", original:extra.original ?? false, examples, documents, slideDecks, modelExamples:extra.modelExamples ?? [], motion: availableMedia.has(skill.motion) ? skill.motion : ""};
});
const availableSkills = new Set(evaluatedSkills.map(skill => skill.slug));
const sourceTags = new Map(editions.skills.map(skill => [skill.slug, new Set((skill as typeof skill & SkillExtension).tags ?? [])]));
const visibleTags = new Map(evaluatedSkills.map(skill => [skill.slug, new Set(skill.tags)]));
export const catalogOutputs: CatalogOutput[] = (editions.outputs as CatalogOutput[]).filter(output =>
  !hiddenArtifactSlugs.has(output.id) && availableSkills.has(output.skillSlug ?? output.id) && availableMedia.has(output.assetId)
).map(output => ({...output, tags: output.tags?.filter(tag => !sourceTags.get(output.skillSlug ?? output.id)?.has(tag) || visibleTags.get(output.skillSlug ?? output.id)?.has(tag)), addedOrder: (additionOrder as Record<string, number>)[output.id], motionId: output.motionId && availableMedia.has(output.motionId) ? output.motionId : undefined}));

export function relatedSkills(slug: string) {
  const skill = evaluatedSkills.find(item => item.slug === slug);
  if (!skill) return [];
  const score = (item: typeof skill) => (skill.relatedSlugs.includes(item.slug) ? 100 : 0)
    + item.tags.filter(tag => skill.tags.includes(tag)).length * 10
    + item.audience.filter(person => skill.audience.includes(person)).length * 2
    + Number(item.type === skill.type);
  const candidates = evaluatedSkills.filter(item => item.slug !== slug && item.type === skill.type);
  // Lead with explicit relationships and shared uses, then fill the grid from
  // the same output category instead of stopping at a handful of tag matches.
  return candidates.sort((a,b) => score(b)-score(a)).slice(0,8);
}
