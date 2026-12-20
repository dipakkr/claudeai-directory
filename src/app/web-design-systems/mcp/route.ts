import { findTemplate, templateCards } from "@/data/web-templates";
import { templateFiles } from "@/data/web-templates/files";
import { designs, findDesign } from "@/data/website-designs";
import { defaultMode, designFile, websiteHtml } from "@/data/website-designs/render";

const current = "2026-07-28";
const legacy = ["2025-11-25", "2025-06-18", "2025-03-26"];
const supported = [current, ...legacy];
const serverInfo = { name: "claude-directory-websites", version: "1.0.0" };
const capabilities = { tools: {} };
const annotations = { readOnlyHint: true, openWorldHint: false };
const tools = [
  {
    name: "list_website_designs",
    description: "List public website designs with their slugs and default themes.",
    annotations,
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_website_design",
    description: "Read the full DESIGN.md and index.html for a website design. Omit theme to use its default.",
    annotations,
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" }, theme: { type: "string", enum: ["light", "dark"] } },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "list_web_templates",
    description: "Browse interactive website templates by project type with their component lists and design systems.",
    annotations,
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_web_template",
    description: "Read the Claude skill, design rules and standalone HTML for a web template. Choose a file to fetch only that part.",
    annotations,
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" }, theme: { type: "string", enum: ["light","dark"] },
        file: { type: "string", enum: ["SKILL.md","DESIGN.md","index.html"] },
      },
      required: ["slug"], additionalProperties: false,
    },
  },
];
const catalog = designs.map(({ slug, brand, category, summary }) => ({
  slug, brand, category, summary, defaultTheme: defaultMode(slug),
}));

type Params = Record<string, unknown>;
function object(value: unknown): value is Params {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function text(value: string) {
  return { type: "text", text: value };
}

function runTool(name: string, args: Params) {
  const fail = (message: string) => ({ isError: true, content: [text(message)] });
  if (name === "list_website_designs") {
    if (Object.keys(args).length) return fail("List website designs without arguments.");
    return { content: [text(JSON.stringify(catalog))] };
  }
  if (name === "list_web_templates") {
    if (Object.keys(args).length) return fail("List templates without arguments.");
    return { content: [text(JSON.stringify(templateCards))] };
  }
  if (name === "get_web_template") {
    const { slug, theme = "light", file } = args;
    if (Object.keys(args).some(key => !["slug","theme","file"].includes(key)) ||
        typeof slug !== "string" || (theme !== "light" && theme !== "dark")) return fail("Invalid template or theme.");
    const project = findTemplate(slug);
    if (!project) return fail("Unknown template. Use list_web_templates to find a slug.");
    const files = Object.entries(templateFiles(project, theme)).filter(([name]) => file === undefined || file === name);
    if (!files.length) return fail("Unknown template file.");
    return { content: files.map(([name, body]) => text(name + "\n" + body)) };
  }
  if (name !== "get_website_design") return null;
  const { slug, theme } = args;
  if (Object.keys(args).some(key => key !== "slug" && key !== "theme") ||
      typeof slug !== "string" || (theme !== undefined && theme !== "dark" && theme !== "light")) {
    return fail("Provide a website slug and optionally a light or dark theme.");
  }
  const design = findDesign(slug, "web-design-systems");
  if (!design) return fail("Unknown website. Use list_website_designs to find an available slug.");
  const mode = theme ?? defaultMode(slug);
  return { content: [
    text("DESIGN.md\n" + designFile(design, mode)),
    text("index.html\n" + websiteHtml(design, mode)),
  ] };
}

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin === null || origin === "https://www.claudeai.directory" || origin === "https://claudeai.directory") return true;
  const url = new URL(request.url);
  return origin === url.origin && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

// This server never opens an SSE stream or allocates a session.
export function GET(request: Request) {
  return allowedOrigin(request)
    ? new Response(null, { status: 405, headers: { Allow: "POST" } })
    : new Response(null, { status: 403 });
}
export const DELETE = GET;

function error(id: unknown, code: number, message: string, status = 400, data?: Params) {
  return Response.json({ jsonrpc: "2.0", id, error: { code, message, data } }, { status });
}

// Bound even chunked requests before parsing. Tool calls only need a slug and theme.
async function readMessage(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let remaining = 65536;
  let body = "";
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    remaining -= value.byteLength;
    if (remaining < 0) {
      await reader.cancel();
      return error(null, -32600, "Request too large", 413);
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) return new Response(null, { status: 403 });
  const { headers } = request;
  if (headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return error(null, -32600, "Expected application/json", 415);
  }
  const accept = headers.get("accept")?.toLowerCase().split(",")
    .filter(part => !/;\s*q\s*=\s*0(?:\.0*)?\s*(?:;|$)/.test(part))
    .map(part => part.split(";")[0].trim());
  if (!accept?.includes("application/json") || !accept.includes("text/event-stream")) {
    return error(null, -32600, "Accept both application/json and text/event-stream", 406);
  }
  const msg = await readMessage(request).catch(() => error(null, -32700, "Parse error"));
  if (msg instanceof Response) return msg;
  if (!object(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string" || !msg.method ||
      ("id" in msg && typeof msg.id !== "string" && !Number.isSafeInteger(msg.id)) ||
      "result" in msg || "error" in msg) {
    return error(null, -32600, "Invalid request");
  }
  const { id, method, params = {} } = msg;
  const invalid = () => error(id, -32602, "Invalid params");
  if (!object(params) || ("_meta" in params && !object(params._meta))) return invalid();
  const meta = object(params._meta) ? params._meta : {};
  const version = headers.get("MCP-Protocol-Version");
  const bodyVersion = meta["io.modelcontextprotocol/protocolVersion"];
  if (version !== null && !supported.includes(version)) {
    return error(id, -32022, "Unsupported protocol version", 400, { supported, requested: version });
  }
  // Modern clients mirror routing fields in headers. Older clients use initialize.
  const modern = version === current;
  if (modern || bodyVersion !== undefined) {
    if (typeof bodyVersion !== "string" || !object(meta["io.modelcontextprotocol/clientCapabilities"])) return invalid();
    const expected = method === "resources/read" ? params.uri :
      method === "tools/call" || method === "prompts/get" ? params.name : null;
    const name = headers.get("Mcp-Name")?.replace(/^=\?base64\?(.+)\?=$/, (_, value) => Buffer.from(value, "base64").toString()) ?? null;
    if (!modern || bodyVersion !== version || headers.get("Mcp-Method") !== method || name !== expected) {
      return error(id, -32020, "Header mismatch");
    }
  }
  if (id === undefined) return new Response(null, { status: 202 });
  const reply = (result: Params) => Response.json({
    jsonrpc: "2.0", id, result: modern
      ? { resultType: "complete", _meta: { "io.modelcontextprotocol/serverInfo": serverInfo }, ...result }
      : result,
  });
  if (method === "initialize" && !modern) {
    const { protocolVersion, capabilities: clientCapabilities, clientInfo } = params;
    if (typeof protocolVersion !== "string" || !object(clientCapabilities) || !object(clientInfo) ||
        typeof clientInfo.name !== "string" || typeof clientInfo.version !== "string") return invalid();
    return reply({ protocolVersion: legacy.includes(protocolVersion) ? protocolVersion : legacy[0], capabilities, serverInfo });
  }
  if (method === "server/discover" && modern) return reply({ supportedVersions: supported, capabilities });
  if (method === "ping") return reply({});
  if (method === "tools/list") return reply({ tools });
  if (method === "tools/call") {
    const { name, arguments: args = {} } = params;
    if (typeof name !== "string" || !object(args)) return invalid();
    const result = runTool(name, args);
    return result ? reply(result) : error(id, -32602, "Unknown tool");
  }
  return error(id, -32601, "Method not found", modern ? 404 : 200);
}
