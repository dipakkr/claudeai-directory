import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";
export { default } from "../web-design-systems/layout";

export const metadata: Metadata = {
  ...shareMetadata("/web-design", "Website templates"),
  title: "Web design templates for Claude",
  description:
    "Try interactive websites, dashboards and CRM templates with downloadable Claude skills, design systems and editable source.",
  alternates: { canonical: "/web-design" },
  robots: { index: false, follow: false },
};
