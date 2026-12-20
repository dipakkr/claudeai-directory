// Run from fe with a dev server. Use --check to validate without updating posters.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const { chromium } = await import(process.env.QA_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.QA_ORIGIN || "http://127.0.0.1:3000";
const check = process.argv.includes("--check");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const list = await page.request.post(base + "/web-design-systems/mcp", {
    data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "list_web_templates" } },
    headers: { Accept: "application/json, text/event-stream" },
  });
  assert.equal(list.status(), 200);
  const templates = JSON.parse((await list.json()).result.content[0].text);
  const folder = "public/design-previews";
  if (!check) await mkdir(folder + "/templates", { recursive: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(page.url() + " " + error.message));
  const seen = new Set();
  for (const { slug, system } of templates) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.match(system, /^[a-z0-9-]+$/);
    const link = base + "/web-design/" + slug + "/";
    for (const theme of ["light", "dark"]) {
      await page.setViewportSize({ width: 1100, height: 720 });
      const preview = await page.goto(link + "preview?theme=" + theme);
      assert.equal(preview.status(), 200, slug);
      const source = await page.request.get(link + "index.html?theme=" + theme);
      assert.ok((await preview.body()).equals(await source.body()), slug + " should match the download");
      await page.evaluate(() => document.fonts.ready);
      if (!check && theme === "light") {
        const screenshot = await page.screenshot();
        await sharp(screenshot)
          .webp({ quality: 91 })
          .toFile(folder + "/templates/" + slug + ".webp");
        if (!seen.has(system)) {
          seen.add(system);
          const path = folder + "/" + system;
          await sharp(screenshot)
            .resize(1100, 680, { position: "top" })
            .webp({ quality: 91 })
            .toFile(path + ".webp");
          await sharp(screenshot)
            .resize(160, 99, { position: "top" })
            .webp({ quality: 84 })
            .toFile(path + "-small.webp");
        }
      }
      for (const width of [1440, 1100, 900, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 750 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (overflow > 0) errors.push(slug + " " + theme + " " + width + " overflows by " + overflow);
      }
    }
    console.log(slug);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
