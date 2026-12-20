import { strToU8, zipSync } from "fflate";
import { findTemplate, type Template } from "@/data/web-templates";
import { templateFiles, type TemplateFile } from "@/data/web-templates/files";
import { previewPolicy, type DesignFileParams } from "@/data/website-designs/response";

// Only the embedded viewer receives this bridge. Accept known component indices
// from the parent rather than evaluating arbitrary selectors from messages.
function embedded(project: Template, html: string) {
  const selectors = project.components.map((item) => item.selector);
  return html.replace(
    "</body>",
    `<script>
(() => {
  const selectors = ${JSON.stringify(selectors)};
  let previous;
  addEventListener("message", event => {
    if (event.source !== parent || event.origin !== location.origin) return;
    const { region, theme } = event.data || {};
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
    if (!Number.isInteger(region)) return;
    if (previous) previous.removeAttribute("data-cad-focus");
    const el = selectors[region] && document.querySelector(selectors[region]);
    if (el) {
      previous = el;
      el.setAttribute("data-cad-focus", "");
      el.scrollIntoView({block:"center",inline:"nearest"});
    }
  });
  addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog[open]")) {
      parent.postMessage("close-design-preview", location.origin);
    }
  });
})();
</script><style>[data-cad-focus]{outline:3px solid #f3793a!important;outline-offset:-3px!important}</style></body>`,
  );
}

export async function GET(request: Request, { params }: DesignFileParams) {
  const { slug, file } = await params;
  const project = findTemplate(slug);
  if (!project) return new Response(null, { status: 404 });
  const query = new URL(request.url).searchParams;
  const files = templateFiles(project, query.get("theme") === "dark" ? "dark" : "light");
  const headers = new Headers({
    "X-Robots-Tag": "noindex",
    "Content-Security-Policy": previewPolicy,
    "X-Content-Type-Options": "nosniff",
  });
  if (file === "source.zip") {
    const entries = Object.entries(files).map(([name, text]) => [slug + "/" + name, strToU8(text)]);
    const archive = zipSync(Object.fromEntries(entries), { level: 4 });
    headers.set("Content-Type", "application/zip");
    headers.set("Content-Disposition", `attachment; filename="${slug}.zip"`);
    return new Response(new Uint8Array(archive), { headers });
  }
  if (file === "preview") {
    headers.set("Content-Type", "text/html; charset=utf-8");
    const html = files["index.html"];
    return new Response(query.get("embed") === "1" ? embedded(project, html) : html, { headers });
  }
  if (!Object.hasOwn(files, file)) return new Response(null, { status: 404 });
  headers.set("Content-Type", (file.endsWith(".md") ? "text/markdown" : "text/html") + "; charset=utf-8");
  headers.set("Content-Disposition", `attachment; filename="${file}"`);
  return new Response(files[file as TemplateFile], { headers });
}
