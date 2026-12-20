import logos from "@/data/mcp-logos.json";

export const featuredDesignSlugs = ["apple", "stripe", "linear", "airbnb", "figma", "notion"];

// Editorial examples use known listings and local logos without paging through the entire API.
const selections = [
  { slug: "github", name: "GitHub", description: "Review a pull request and flag risky changes." },
  { slug: "figma", name: "Figma", description: "Turn a design into working components." },
  { slug: "supabase", name: "Supabase", description: "Inspect a schema and write a query." },
  { slug: "notion", name: "Notion", description: "Find project notes and draft a brief." },
  { slug: "stripe", name: "Stripe", description: "Check a payment or look up an invoice." },
  { slug: "slack", name: "Slack", description: "Summarize a thread and pull out decisions." },
  { slug: "linear", name: "Linear", description: "Turn meeting notes into project issues." },
  { slug: "canva", name: "Canva", description: "Create a social post from a template." },
  { slug: "vercel", name: "Vercel", description: "Find out why a deployment failed." },
] as const;
export const homeMcpExamples = selections.map(item => ({
  ...item, href: "/mcp/" + item.slug, iconUrl: logos[item.slug],
}));
export const [heroServer, ...featuredServers] = homeMcpExamples;

// Additional directory picks. Connectors share MCP detail URLs. Only the
// separately maintained setup guides have /connectors/[slug] destinations.
function picks(entries: [keyof typeof logos, string, string][]) {
  return entries.map(([slug, name, description]) => ({
    slug, name, description, href: "/mcp/" + slug, iconUrl: logos[slug],
  }));
}

export const additionalServers = picks([
  ["context7", "Context7", "Look up current library documentation."],
  ["excalidraw-app-demo", "Excalidraw", "Create interactive hand-drawn diagrams."],
  ["sentry", "Sentry", "Trace a recurring error to its source."],
  ["postgresql", "PostgreSQL", "Inspect a schema and run read-only queries."],
  ["playwright-mcp", "Playwright MCP", "Automate browser interactions."],
  ["cloudinary", "Cloudinary", "Transform and deliver images and videos."],
  ["netlify", "Netlify", "Manage sites and their deployments."],
  ["hugging-face", "Hugging Face", "Explore the Hub and Gradio apps."],
]);

export const additionalConnectors = picks([
  ["airtable", "Airtable", "Read and update records in a base."],
  ["asana", "Asana", "Coordinate tasks, projects and goals."],
  ["miro", "Miro", "Read and create content on a board."],
  ["hubspot", "HubSpot", "Review a deal before a sales call."],
  ["box", "Box", "Search files and explore their contents."],
  ["clickup", "ClickUp", "Manage projects with your team."],
]);
