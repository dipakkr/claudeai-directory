// From fe with the local dev server running: node scripts/render-design-previews.mjs [--check] [slug ...]
import assert from "node:assert/strict";
import sharp from "sharp";

const { chromium } = await import(process.env.QA_PLAYWRIGHT_MODULE || "playwright");
const catalog = "http://localhost:3000/web-design-systems";
const requested = process.argv.slice(2).filter(arg => arg !== "--check");
const checkOnly = process.argv.includes("--check");
const desktop = { width: 1100, height: 680 };
const browser = await chromium.launch();

try {
  const directory = await browser.newPage({ javaScriptEnabled: false });
  await directory.route("**/*", route => route.request().isNavigationRequest() ? route.continue() : route.abort());
  await directory.goto(catalog);
  const slugs = await directory.locator('#designs li a').evaluateAll(links => links.map(a => a.pathname.split("/").pop()));
  assert.ok(slugs.length && slugs.every(slug => /^[a-z0-9-]+$/.test(slug)), "Expected design links in the catalog");
  for (const slug of requested) assert.ok(slugs.includes(slug), "Unknown design " + slug);
  await directory.close();

  const page = await browser.newPage({ viewport: desktop, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(page.url() + " " + error.message));
  await page.route("**/*", route => route.request().url().startsWith(catalog + "/") ? route.continue() : route.abort());

  for (const slug of requested.length ? requested : slugs) {
    const root = catalog + "/" + slug;
    await page.setViewportSize(desktop);
    const original = await page.goto(root + "/preview");
    assert.ok(original.ok(), root);
    await page.evaluate(() => document.fonts.ready);
    const defaultMode = await page.locator("html").getAttribute("data-theme");
    const image = checkOnly ? null : await page.screenshot();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (const mode of ["light", "dark"]) {
      await page.setViewportSize(desktop);
      const theme = "?theme=" + mode;
      const preview = await page.goto(root + "/preview" + theme);
      const download = await page.request.get(root + "/index.html" + theme);
      assert.ok(preview.ok() && download.ok(), root + theme);
      assert.ok((await preview.body()).equals(await download.body()), root + theme + " preview differs from download");
      assert.equal(await page.locator("html").getAttribute("data-theme"), mode);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [1440, 1100, 768, 390, 320]) {
        await page.setViewportSize({ width, height: desktop.height });
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (extra > 0) errors.push(slug + " " + mode + " at " + width + "px overflows by " + extra + "px");
      }
    }
    if (image) {
      const path = "public/design-previews/" + slug;
      await sharp(image).webp({ quality: 91 }).toFile(path + ".webp");
      await sharp(image).resize(160).webp({ quality: 85 }).toFile(path + "-small.webp");
    }
    console.log(slug, defaultMode, height + "px");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
