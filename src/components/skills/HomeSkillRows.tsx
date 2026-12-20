import { evaluatedSkills, mediaAsset } from "@/data/studio/catalog";
import SkillPreviewRows from "./SkillPreviewRows";

const collections = [
  { id: "featured", title: "Featured Agent Skills", description: "Preview what a skill can make. Download it and use it with your own brief.", href: "/skills", slugs: ["editorial-illustration", "motion-product-demo", "shopify-product-hero", "product-launch-deck", "brand-mascot", "product-feature-callouts"] },
  { id: "video", title: "Video & Motion Skills", description: "Product demos, launch films and motion graphics for your next release.", href: "/skills?output=Video", slugs: ["workflow-proof-reel", "product-screen-film", "tilted-media-wall", "motion-logo-reveal", "motion-device-handoff", "kinetic-headline-reel"] },
  { id: "slides", title: "Presentation Skills", description: "Turn your ideas into pitch decks, proposals and visual stories.", href: "/skills?output=Slides", slugs: ["glass-product-deck", "investor-pitch-deck", "brand-strategy-deck", "storybook-slides", "freelance-proposal-deck", "case-study-results-deck"] },
];

export default function HomeSkillRows() {
  return <SkillPreviewRows rows={collections.map(collection => ({
    ...collection,
    skills: collection.slugs.map(slug => {
      const skill = evaluatedSkills.find(item => item.slug === slug);
      if (!skill) throw new Error(`Missing homepage skill: ${slug}`);
      return { slug, name: skill.name.replace(/^Motion · /, ""), type: skill.type, asset: mediaAsset(skill.assets[0]), motion: skill.motion ? mediaAsset(skill.motion) : undefined };
    }),
  }))} />;
}
