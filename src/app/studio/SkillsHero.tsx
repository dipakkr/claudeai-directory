import { SkillOfferCopy } from "./useSkillPrices";
import CollectionBanner from "@/components/directory/CollectionBanner";
import { AgentLogos } from "@/components/directory/DirectoryHero";
import { mediaAssets, mediaImage } from "@/data/studio/catalog";
import downloads from "@/data/studio/downloads.json";

// These are the gallery exports, including the final frame of the railway film.
const previews = ["motion-vector-draw-on-01", "sensory-product-ad-05", "editorial-illustration-01"].flatMap((id) => {
  const asset = mediaAssets.find((item) => item.id === id);
  if (!asset || !downloads.some((file) => "cad-" + file.slug === asset.skill && file.bytes > 0)) return [];
  const image = asset.files.find((file) => file.width === 960) ?? mediaImage(asset);
  return [{ src: image.url, width: image.width ?? asset.width, height: image.height ?? asset.height }];
});

export default function SkillsHero() {
  return (
    <CollectionBanner
      title="Skills"
      description={<SkillOfferCopy fallback="Explore images, videos, decks and websites. See how each was made and choose a skill for your project." />}
      previews={previews}
    >
      <AgentLogos hosts={["claude", "codex", "cursor"]} />
    </CollectionBanner>
  );
}
