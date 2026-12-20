export type FounderTask = {
  id: string; title: string; description: string; input: string; output: string;
  skills?: string[]; pilot?: string; limitation?: string;
};
export const ecommerceStages: { id: string; title: string; description: string; tasks: FounderTask[] }[] = [
  { id: "explore", title: "Explore an idea", description: "Clarify the business before you commit to a product.", tasks: [
    { id: "store-brief", title: "Describe my business once", description: "Turn your notes into a shared store brief that the next skill can use.", input: "Your products, audience, market, currency and what you already know.", output: "Business brief, sourced product facts, missing questions and next steps.", pilot: "cad-ecommerce-store-brief", limitation: "Pilot checked with two fictional businesses. Independent founder use is still untested." },
    { id: "opportunity", title: "Validate my product idea", description: "Research customers, alternatives and evidence of demand.", input: "Product idea, target customer and market.", output: "Sourced opportunity review and a small validation experiment." },
    { id: "economics", title: "Check whether the numbers work", description: "Understand costs, margins and the assumptions behind your price.", input: "Supplier quotes, packaging, delivery, fees and proposed prices.", output: "Cost worksheet, margin scenarios and missing-cost questions." },
  ]},
  { id: "launch", title: "Prepare to launch", description: "Turn confirmed product facts into a store that is ready for review.", tasks: [
    { id: "listing", title: "Write my product listings", description: "Reuse the store brief to create consistent copy and product variants.", input: "The shared store context, confirmed product facts, SKUs and prices.", output: "Product copy, claim ledger and a draft Shopify CSV.", pilot: "cad-ecommerce-product-listing", limitation: "Creates new-product drafts. A real Shopify import has not been tested." },
    { id: "storefront", title: "Design my storefront", description: "Build an editorial storefront concept around your products and brand.", input: "Store brief, product content, brand direction and supplied assets.", output: "A multi-page website design with editable source.", skills: ["editorial-storefront"], limitation: "Design workflow only. Payments, shipping and a connected Shopify store require separate setup." },
    { id: "collection", title: "Create a collection banner", description: "Give a product collection a clear visual introduction.", input: "Collection brief, supplied product references and intended banner placement.", output: "A text-free collection banner with space for your store heading.", skills: ["shopify-collection-banner"], limitation: "Requires an image-generation tool and a product-fidelity review." },
    { id: "readiness", title: "Check my store before launch", description: "Review payments, shipping, policies and the purchase journey.", input: "Store configuration and access to an authorized test environment.", output: "Evidence-backed pass, fail and not-checked launch checklist." },
  ]},
  { id: "customers", title: "Get customers", description: "Prepare useful creative work around a real offer.", tasks: [
    { id: "ads", title: "Make ads for my product category", description: "Choose the creative workflow closest to what you sell.", input: "Store brief, actual product references, audience and exact offer terms.", output: "Ad image concepts and short demonstration storyboards.", skills: ["beauty-product-ads", "fashion-product-ads", "home-product-ads", "tech-accessory-ads", "sports-outdoor-ads"], limitation: "Creative production does not launch campaigns or establish ad performance." },
    { id: "motion", title: "Turn my assets into a short ad", description: "Assemble your approved images and clips into a reviewable video.", input: "Approved artwork or video clips, sequence and wording.", output: "MP4 review master and optional GIF.", skills: ["ad-motion-export"], limitation: "Still-image inputs produce an animatic, not newly filmed product footage." },
    { id: "sale", title: "Prepare a seasonal promotion", description: "Make creative work for an offer with clear terms.", input: "Actual offer, eligible products, dates and approved claims.", output: "Seasonal campaign artwork.", skills: ["seasonal-sale-campaign"] },
    { id: "retention", title: "Build my customer email flows", description: "Plan welcome, post-purchase and return-customer messages.", input: "Store policies, customer stages and email platform rules.", output: "Flow triggers, exclusions, draft messages and a review checklist." },
  ]},
  { id: "operations", title: "Run the business", description: "Handle customer questions and stock with consistent information.", tasks: [
    { id: "support", title: "Prepare my customer support system", description: "Create useful replies grounded in your real policies.", input: "Shipping and return policies, common questions and escalation rules.", output: "Support knowledge, reply drafts and human handoff rules." },
    { id: "stock", title: "Plan my inventory", description: "Understand stock levels and what needs attention.", input: "Inventory, sales history, supplier lead times and open orders.", output: "Stock review, replenishment assumptions and exceptions." },
  ]},
  { id: "improve", title: "Improve results", description: "Use actual business data to decide what to do next.", tasks: [
    { id: "weekly", title: "Understand last week's business", description: "Review sales, refunds and costs together.", input: "Order exports, refunds, discounts and known product costs.", output: "Reconciled trading review and three evidence-linked next actions." },
    { id: "data-story", title: "Explain a finding visually", description: "Turn a small, verified dataset into a readable graphic.", input: "Your checked figures, units, sources and the point to communicate.", output: "A labelled visual for a business update.", skills: ["linkedin-data-story"], limitation: "This visualizes supplied findings. It does not replace a trading analysis." },
  ]},
];

export const founderStartPrompt = `Use cad-ecommerce-store-brief. I am starting an ecommerce business.
My products are: [describe them].
My customers and market are: [describe them].
My platform and currency are: [add if known].
My current stage is: [idea / preparing to launch / already selling].
Organize what I know into a reusable store brief. Keep unknown facts explicit, ask the most important missing questions, and recommend the next task. Do not invent prices, product claims or policies.`;
