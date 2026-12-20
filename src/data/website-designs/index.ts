import { originalSystems } from "../web-templates";
import { defaultMode } from "./render";
import { products } from "./products";
import { software } from "./software";
import { editorial } from "./editorial";
import { airbnb } from "./airbnb";
import { duolingo } from "./duolingo";
import { elevenlabs } from "./elevenlabs";
import { finance } from "./finance";
import { netflix } from "./netflix";
import { tools } from "./tools";
import { workspaces } from "./workspaces";
import { activityApp } from "./app-activity";
import { musicApp } from "./app-music";
import { plannerApp } from "./app-planner";
import type { WebsiteDesign } from "./types";

export const designs = [
  ...products, ...software, ...editorial, ...finance, ...tools, ...workspaces,
  airbnb, duolingo, elevenlabs, netflix, ...originalSystems,
].sort((a, b) => a.brand.localeCompare(b.brand, "en"));

export const appDesigns = [musicApp, activityApp, plannerApp];

function listing(design: WebsiteDesign) {
  const { slug, brand, example, category, summary } = design;
  const [canvas, , text, muted, border, accent] = design[defaultMode(slug)];
  return { slug, brand, example, category, summary, swatches: [canvas, border, muted, text, accent] };
}

export const listings = designs.map(listing);
export const appListings = appDesigns.map(listing);
export type Listing = (typeof listings)[number];
export type Catalog = "web-design-systems" | "apps";

export function findDesign(slug: string, catalog: Catalog = "web-design-systems") {
  return (catalog === "apps" ? appDesigns : designs).find(design => design.slug === slug);
}
