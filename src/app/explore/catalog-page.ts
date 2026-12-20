import "server-only";
import { createHash } from "node:crypto";
import { allArtifactExamples } from "./reviewed-artifacts";
import { communityArtifacts } from "./community-artifacts";
import { queryExamples, parseFilters, type ExampleParams } from "./catalog-query";

const firstRow = ["shopify-product-hero-01", "motion-cinematic-launch-04", "bold-cutout-og-03"];
const curated = [
  ...firstRow.flatMap((slug) => allArtifactExamples.filter((example) => example.slug === slug)),
  ...allArtifactExamples.filter((example) => !firstRow.includes(example.slug)),
];


export async function examplePage(params: ExampleParams, cumulative = false) {
  const filters = parseFilters(params);
  // Keep approved submissions first. Reverse only the image selection, before
  // pagination, without changing the default library or alphabetical sort.
  const examples = filters.selected?.id === "images" && !filters.alphabetical
    ? [...curated].reverse()
    : curated;
  const collection = [...(await communityArtifacts()), ...examples];
  const revision = createHash("sha256").update(JSON.stringify(collection)).digest("hex");
  return { ...queryExamples(collection, filters, cumulative), revision };
}
