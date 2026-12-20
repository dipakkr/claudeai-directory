import type { Template } from "./index";
import { designFile, websiteHtml, type Mode } from "../website-designs/render";

// These are the integration decisions Claude should check with the builder,
// in addition to each example's selector map, data requirements and test cases.
const guidance: Record<Template["category"], string> = {
  Portfolio:
    "Gather approved projects, image credits, role, outcomes and preferred contact method. Keep case studies accessible from the project list, return focus when closing a project and provide useful alt text. Never invent client endorsements.",
  "E-commerce":
    "Model products, variants and cart lines separately. Treat two variants as distinct lines and calculate display totals in minor units. Validate prices, inventory and checkout on the server. For Shopify, map each section to Liquid settings and use real variant IDs from the merchant’s catalog.",
  SaaS: "Agree on a single primary action. Show the product in use before pricing. Make the sample deterministic, state how the billing period changes totals and get confirmation before connecting account creation or charging users.",
  Dashboard:
    "Establish the source, time range, units and permissions for each metric or record. Derive charts and tables from consistent data and preserve filter state. Offer a text alternative for each visual trend and handle missing values separately from zero.",
  CRM: "Keep record IDs stable across filters, editors and stage changes. Recompute counts and currency totals from the matching records after each edit. Provide a keyboard alternative to dragging. Verify permissions and a rollback path before persisting changes.",
};

export function templateFiles(project: Template, mode: Mode) {
  const { title, slug, example, summary, components, tasks, integrations, design } = project;
  const bullets = (items: string[]) => items.map((item) => "- " + item).join("\n");
  const scope = components.map((c) => `- **${c.name}** (\`${c.selector}\`) — ${c.description}`).join("\n");
  const skill = `---
name: ${slug}
description: ${JSON.stringify(`Use when building or adapting the ${title} template. ${summary}`)}
---

# ${title}

Use the adjacent index.html as a working example and DESIGN.md for the ${design.brand} visual system. Open the HTML locally to try the interface. The starting theme is ${mode}.

## Adapt the example

1. Identify the audience, main action and data the project needs. Ask for missing critical details. Keep the project's framework, conventions and existing integrations.
2. Replace ${example} and its sample content with the user's own branding and verified material. Keep illustrative data clearly labeled until a real source is connected.
3. Map the regions below to reusable components. Preserve keyboard access, focus, loading and empty states. Reuse the existing theme variables.
4. Keep actions local unless the user requests a real integration. Explain what is simulated. Never include service credentials in client code.

## Project requirements\n\n${guidance[project.category]}\n\n## Component map

${scope}

## Services to connect for production

${bullets(integrations)}

## Acceptance checks

Run these checks on the supplied example, then repeat the equivalent flows after customization.

${bullets(tasks)}

Test desktop, tablet and mobile widths and both themes. Verify that keyboard navigation works and there is no unintended horizontal scrolling. Report any remaining sample data or disconnected action.
`;
  return {
    "SKILL.md": skill,
    "DESIGN.md": designFile(design, mode),
    "index.html": websiteHtml(design, mode),
  };
}
export type TemplateFile = keyof ReturnType<typeof templateFiles>;
