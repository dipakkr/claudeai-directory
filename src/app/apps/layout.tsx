import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export { default } from "../web-design-systems/layout";

export const metadata: Metadata = {
  ...shareMetadata("/apps", "App design"),
  title: "App Design",
  description: "Try interactive app designs, copy their design rules and adapt the working interfaces for your project.",
  robots: { index: false, follow: false },
};
