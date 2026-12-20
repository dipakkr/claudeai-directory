import { skillPacks } from "@/data/studio/packs";
import HomeSkillCard from "./HomeSkillCard";
import SkillCategoryBrowser from "./SkillCategoryBrowser";

const collections = [
  { id: "images", slug: "product-visuals-pack", label: "Product launch images", title: "Product images, ready for your next launch.", description: "Start with your product photo. Create store images, feature callouts and campaign scenes.", output: "Images" },
  { id: "video", slug: "product-motion-pack", label: "Product launch videos", title: "Show your product in motion.", description: "Turn your brief into a product demo, launch film or animated brand moment.", output: "Video" },
  { id: "presentations", slug: "business-presentations-pack", label: "Presentations & pitches", title: "Give your next idea a clear story.", description: "Build a launch deck, proposal or investor pitch from your own content.", output: "Slides" },
];

export default function HomeSkillCollections() {
  return <SkillCategoryBrowser categories={collections.map(collection => {
    const pack = skillPacks.find(item => item.slug === collection.slug)!;
    return { ...collection, count: pack.included.length, cards: pack.included.slice(0, 4).map(skill => <HomeSkillCard key={skill.slug} skill={skill} />) };
  })} />;
}
