import "server-only";
import { catalogOutputs, evaluatedSkills, mediaAsset, type CatalogOutput } from "./catalog";
import cardCovers from "./card-covers.json";
import type { StudioMedia } from "./media-types";
import { formatLabels, outputFormat, queryCatalog, type CatalogParams } from "./catalog-query";

// Send just one lightweight poster per format to the skills browser.
const covers: Record<keyof typeof formatLabels, string> = {
  Video: "match-cut-edit", Websites: "product-launch-site", "Web apps": "project-knowledge-graph",
  Slides: "shift-handover-rehearsal", Images: "sensory-product-ad", "3D Models": "printable-vessel",
};
export const skillFormats = (Object.keys(formatLabels) as Array<keyof typeof formatLabels>).flatMap(value => {
  const items = catalogOutputs.filter(item => outputFormat(item) === value);
  if (!items.length) return [];
  const example = items.find(item => item.skillSlug === covers[value]) ?? items[0];
  const cover = mediaAsset(example.assetId).files.find(file => file.mime === "image/webp")!;
  const count = new Set(items.map(item => item.skillSlug ?? item.href.split("?")[0])).size;
  return [{ value, label: formatLabels[value], count, poster: cover.url }];
});
export const skillNavigation = skillFormats.map(({ value, label, count }) => ({ value, label, count }));
export type SkillFormat = (typeof skillFormats)[number];

export function previewAsset(id: string, motion = false): StudioMedia {
  const asset = mediaAsset(id);
  const files = asset.files.filter(file => motion
    ? file.role !== "full" && (file.mime === "video/mp4" || file.mime === "video/webm")
    : file.mime === "image/webp");
  return { id: asset.id, kind: asset.kind, alt: asset.alt, width: asset.width, height: asset.height, files };
}

// Card-only compositions keep detail galleries and downloadable masters unchanged.
const coversByOutput: Readonly<Partial<Record<string, StudioMedia & { exampleIds?: string[] }>>> = cardCovers;

const imageExampleCounts = new Map(evaluatedSkills.filter(skill => skill.type === "Images").map(skill => [skill.slug, skill.examples.length]));

/** Build the same lightweight card for catalog results and plugin examples. */
export function catalogCard(item: CatalogOutput, searching = false) {
  const cover = coversByOutput[item.assetId];
  const exampleCount = imageExampleCounts.get(item.skillSlug ?? item.id);
  // Search results preserve the specifically matching example deep link.
  const href = cover?.exampleIds && !searching ? item.href.split("?")[0] : item.href;
  return { id: item.id, name: item.skill, output: item.output, format: outputFormat(item), href, exampleCount, asset: cover ?? previewAsset(item.assetId), motion: item.motionId ? previewAsset(item.motionId, true) : undefined };
}

/** Shared by initial server rendering and incremental requests. Never send full manifests. */
export function catalogPage(params: CatalogParams) {
  const result = queryCatalog(catalogOutputs, params);
  const items = result.items.map(item => catalogCard(item, Boolean(result.filters.q)));
  return { ...result, items };
}
