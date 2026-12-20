import type { Mode } from "./render";

export function websiteUsage(origin: string, slug: string, brand: string, mode: Mode) {
  // Both the local preview and the public site serve these routes on their own host.
  const endpoint = `${origin}/web-design-systems/mcp`;
  const setup = `Connect Claude AI Directory as a read-only MCP server named claude-directory using Streamable HTTP at ${endpoint}. No API key is needed.

Check whether this connection already exists. If it doesn't, show me the setup for this AI tool and ask before changing my configuration. If you cannot configure it directly, guide me through the manual steps.

Once connected, call list_website_designs and confirm that ${brand} (slug: ${slug}) is available. Wait for my instructions before editing project files. When I ask you to apply the design, call get_website_design with the slug and requested theme. Use DESIGN.md for the rules and index.html for the working example.`;
  const folder = `${slug}-design`;
  const url = (file: string) => `${origin}/web-design-systems/${slug}/${file}?theme=${mode}`;
  const command = [
    `mkdir ${folder}`,
    ...["DESIGN.md", "index.html"].map(file => `curl -fsS '${url(file)}' -o ${folder}/${file}`),
  ].join(" &&\n");
  return {
    endpoint, setup, folder, command,
    apply: `Apply the ${brand} design system (${mode} theme) from Claude AI Directory to this project. Keep my branding and content.`,
    offline: `Use ${folder}/DESIGN.md and ${folder}/index.html to apply the ${brand} design system (${mode} theme) to this project. Keep my branding and content.`,
    clients: [
      { name: "Claude Code", icon: "claude-color", hint: "Run in your project folder, then use /mcp in Claude Code to check the connection.",
        config: `claude mcp add --transport http claude-directory ${endpoint}` },
      { name: "Codex", icon: "openai", hint: "Run in your terminal, then check the server with codex mcp list.",
        config: `codex mcp add claude-directory --url ${endpoint}` },
      { name: "Cursor", icon: "cursor", hint: "Merge this entry into .cursor/mcp.json in your project. Keep any existing servers.",
        config: JSON.stringify({ mcpServers: { "claude-directory": { url: endpoint } } }, null, 2) },
      { name: "Gemini CLI", icon: "gemini-color", hint: "Run in your project folder, then check the server with gemini mcp list.",
        config: `gemini mcp add --transport http claude-directory ${endpoint}` },
    ],
  };
}
