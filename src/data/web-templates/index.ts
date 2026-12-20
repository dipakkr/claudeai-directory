import type { WebsiteDesign } from "../website-designs/types";
import type { ProjectTemplate, TemplateFamily, TemplateSystem } from "./types";
import { dashboard } from "./dashboard";
import { portfolio } from "./portfolio";
import { commerce } from "./commerce";
import { crm } from "./crm";
import { saas } from "./saas";

// Keep the complete HTML on the server. Only selected projects load a sandbox.
const families: TemplateFamily[] = [saas, dashboard, commerce, portfolio, crm];
export const categories = families.map((f) => f.category);

function asDesign(system: TemplateSystem, template: ProjectTemplate): WebsiteDesign {
  const { example, body, js, css } = template;
  return { ...system, ...template.palette, example, body, js, css, original: true };
}

export const originalSystems = families.map(({ system, templates }) => asDesign(system, templates[0]));
export const templates = families.flatMap(({ category, system, templates }) =>
  templates.map((t, position) => ({ ...t, category, position, design: asDesign(system, t) })),
);
export type Template = (typeof templates)[number];

export function templateCard({ slug, title, summary, example, category, components, design }: Template) {
  return {
    slug,
    title,
    summary,
    example,
    category,
    system: design.slug,
    brand: design.brand,
    components: components.map((c) => c.name),
  };
}
export type TemplateCard = ReturnType<typeof templateCard>;

// Alternate the project types so the first row shows the range of the collection.
export const templateCards = [...templates].sort((a, b) => a.position - b.position).map(templateCard);

export function findTemplate(slug: string) {
  return templates.find((t) => t.slug === slug);
}
