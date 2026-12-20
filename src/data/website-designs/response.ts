import { findDesign, type Catalog } from "@/data/website-designs";
import { defaultMode, designFile, websiteHtml } from "@/data/website-designs/render";

export const previewPolicy = "sandbox allow-scripts; default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";

export type DesignFileParams = { params: Promise<{ slug: string; file: string }> };

export async function designResponse(catalog: Catalog, request: Request, { params }: DesignFileParams) {
  const { slug, file } = await params;
  const design = findDesign(slug, catalog);
  if (!design || !["preview", "index.html", "DESIGN.md"].includes(file)) {
    return new Response(null, { status: 404 });
  }

  const search = new URL(request.url).searchParams;
  const theme = search.get("theme");
  const mode = theme === "dark" || theme === "light" ? theme : defaultMode(slug);
  const markdown = file === "DESIGN.md";
  const headers = new Headers({
    "Content-Type": markdown ? "text/markdown; charset=utf-8" : "text/html; charset=utf-8",
    "X-Robots-Tag": "noindex",
    "Content-Security-Policy": previewPolicy,
  });
  if (file !== "preview") headers.set("Content-Disposition", `attachment; filename="${file}"`);
  let content = markdown ? designFile(design, mode) : websiteHtml(design, mode);
  // Key events in a sandboxed frame cannot bubble to the gallery dialog.
  // Keep this bridge out of standalone previews, downloads and MCP responses.
  if (file === "preview" && catalog === "web-design-systems" && search.get("gallery") === "1") {
    content = content.replace("</body>", `<script>
window.addEventListener("keydown", event => {
  if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
  if (parent !== window) parent.postMessage("close-design-preview", location.origin);
});
</script>
</body>`);
  }
  return new Response(content, { headers });
}
