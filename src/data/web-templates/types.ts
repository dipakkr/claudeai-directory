import type { WebsiteDesign } from "../website-designs/types";

export type ProjectCategory = "Portfolio" | "E-commerce" | "SaaS" | "Dashboard" | "CRM";
export type TemplateSystem = Omit<WebsiteDesign, "example" | "body" | "css" | "js">;
export type ProjectTemplate = {
  palette?: Pick<TemplateSystem, "light" | "dark">;
  slug: string;
  title: string;
  example: string;
  summary: string;
  components: { name: string; selector: string; description: string }[];
  tasks: string[];
  integrations: string[];
  body: string;
  css: string;
  js: string;
};
export type TemplateFamily = {
  category: ProjectCategory;
  system: TemplateSystem;
  templates: ProjectTemplate[];
};
