/* eslint-disable @typescript-eslint/no-require-imports -- Node test harness. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function load(file, modules = {}) {
  const src = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const out = {};
  new Function("exports", "require", src)(out, id => modules[id] ?? {});
  return out;
}

const { shareMetadata, DEFAULT_OG_IMAGE } = load("src/lib/seo.ts");
const { resolveShare } = load("src/lib/server/share-data.ts", {
  "@/data/catalog-visibility": { hiddenSkillSlugs: new Set(["held"]) },
  "@/data/studio/catalog": {
    evaluatedSkills: [{ slug: "test", name: "My example", assets: ["cover"] }],
    mediaAsset: id => ({ files: [{ mime: "image/webp", url: "/studio/media/" + id + "/960.webp" }] }),
  },
  "@/app/explore/community-artifacts": {
    findArtifact: () => ({ title: "Community submission", community: {}, image: "https://example.com/untrusted.jpg" }),
  },
});

test("Open Graph and X resolve to the same versioned public image", () => {
  const { openGraph, twitter } = shareMetadata("/skills/test", "My example");
  assert.equal(openGraph.images[0].url, "/share/v1/skills/test");
  assert.equal(openGraph.images[0].url, twitter.images[0]);
  assert.notEqual(openGraph.images[0].url, DEFAULT_OG_IMAGE.url);
  assert.equal(openGraph.images[0].width, 1200);
  assert.equal(openGraph.images[0].height, 630);
});

test("sections, nested pages and skill examples use distinct titles and local media", async () => {
  assert.equal((await resolveShare(["skills"])).title, "Skills for Claude");
  assert.equal((await resolveShare(["skills", "packs"])).title, "Skill packs");
  assert.equal((await resolveShare(["llm-api-pricing", "cost-calculator"])).title, "API cost calculator");
  const item = await resolveShare(["skills", "test"]);
  assert.equal(item.title, "My example");
  assert.equal(item.artwork, "/studio/media/cover/960.webp");
  assert.equal((await resolveShare(["explore", "community-1"])).artwork, undefined);
});

test("unlisted, private and malformed paths cannot choose card content", async () => {
  for (const path of [["dashboard"], ["launches", "draft", "edit"], ["skills", "held"], ["skills", ".."], ["feed", "foo/bar"], ["u", "name?token=x"], ["constructor"], ["unknown", "example"]]) {
    assert.equal(await resolveShare(path), undefined);
  }
});
