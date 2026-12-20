import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { evaluatedSkills, mediaAsset } from "@/data/studio/catalog";
import { ecommerceStages } from "@/data/studio/profiles/ecommerce";
import FounderCollection, { type FounderCollectionCard } from "./FounderCollection";

export const metadata: Metadata = {
  ...shareMetadata("/skills/for/ecommerce-founders", "Skills for ecommerce founders"),
  title: "Skills for ecommerce founders | Claude Directory", description: "Browse ecommerce skills for your store, brand, ad campaigns and business updates. Preview the work and purchase individual skills.", alternates: { canonical: "/skills/for/ecommerce-founders" } };

const groups = [
  { id: "store", title: "Store & listings", description: "Bring your store and product catalogue to life.", skills: ["shopify-product-hero", "editorial-storefront"] },
  { id: "brand", title: "Brand & content", description: "Give your business a consistent look and story.", skills: ["brand-strategy-deck", "shopify-collection-banner", "product-launch-deck", "kinetic-headline-reel", "tilted-media-wall", "workflow-crew-launch"] },
  { id: "ads", title: "Ads & campaigns", description: "Create campaigns for what you sell.", skills: ["beauty-product-ads", "fashion-product-ads", "home-product-ads", "tech-accessory-ads", "sports-outdoor-ads", "seasonal-sale-campaign", "ad-motion-export", "square-morph-reel"] },
  { id: "education", title: "Customer education", description: "Help shoppers understand your products and policies.", skills: ["presenter-chat-reel"] },
  { id: "reporting", title: "Reporting", description: "Make your findings easy to understand.", skills: ["linkedin-data-story", "sliding-chart-reel"] },
];
const descriptions: Record<string,string> = {
  "shopify-product-hero": "Prepare a clear product image for your store’s main listing.",
  "editorial-storefront": "Preview an editorial storefront concept.",
  "brand-strategy-deck": "Present your positioning, visual identity and brand voice.",
  "shopify-collection-banner": "Create a visual header for your product collections.",
  "product-launch-deck": "Turn your product story into a launch presentation.",
  "beauty-product-ads": "Campaign concepts for skincare, makeup and fragrance.",
  "fashion-product-ads": "Ad concepts for apparel, footwear and accessories.",
  "home-product-ads": "Show everyday uses for home and kitchen products.",
  "tech-accessory-ads": "Explain the features of electronics and accessories.",
  "sports-outdoor-ads": "Create ads around preparation, activity and adventure.",
  "seasonal-sale-campaign": "Put your real offer at the centre of a seasonal campaign.",
  "ad-motion-export": "Assemble approved images and clips into a short ad.",
  "linkedin-data-story": "Turn supplied figures into a clear, labelled graphic.",
  "kinetic-headline-reel": "Turn three product or brand tips into a short animated reel.",
  "tilted-media-wall": "Show a collection of your artwork or product media in motion.",
  "workflow-crew-launch": "Introduce a store workflow with an original animated crew.",
  "square-morph-reel": "Show a product workflow unfolding in a square launch film.",
  "presenter-chat-reel": "Explain a common buying question with a presenter-led demo.",
  "sliding-chart-reel": "Animate a comparison from your supplied figures and units.",
};

export default function EcommerceFoundersPage() {
  const categories = groups.map(group=>{
    const cards: FounderCollectionCard[] = group.skills.map(slug=>{
      const skill=evaluatedSkills.find(item=>item.slug===slug);
      if(!skill) throw new Error(`Missing founder collection skill: ${slug}`);
      return { id:slug, name:skill.name, description:descriptions[slug], type:skill.type, href:`/skills/${slug}`, asset:mediaAsset(skill.assets[0]), motion:skill.motion?mediaAsset(skill.motion):undefined, examples:skill.type==="Slides"?skill.slideDecks.length:skill.examples.length };
    });
    if(group.id==="store") for(const pilot of [
      { id:"store-brief", name:"Store Brief", description:"One reusable brief for your products, audience and policies.", type:"Brief + JSON", skill:"cad-ecommerce-store-brief" },
      { id:"product-listing", name:"Product Listing", description:"Product copy and a draft Shopify CSV from confirmed facts.", type:"Copy + CSV", skill:"cad-ecommerce-product-listing" },
    ]) {
      cards.push({...pilot, pilot:true});
    }
    return {id:group.id,title:group.title,description:group.description,cards};
  });
  const planned=ecommerceStages.flatMap(stage=>stage.tasks).filter(task=>!task.skills&&!task.pilot).map(task=>task.title);
  return <FounderCollection categories={categories} planned={planned}/>;
}
