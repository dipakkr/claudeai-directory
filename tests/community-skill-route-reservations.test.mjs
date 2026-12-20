import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function manifest(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
}

test("the approval manifests cover every packaged skill URL, including held and preview entries", () => {
  const skills = manifest("../src/data/studio/edition-catalog.json").skills;
  const packs = manifest("../src/data/studio/packs.json");
  for (const [frontend, file] of [[skills, "studio-products"], [packs, "studio-packs"]]) {
    const reserved = new Set(manifest(`../../backend/app/data/${file}.json`).map(item => item.slug));
    for (const { slug } of frontend) {
      assert.ok(reserved.has(slug), `/skills/${slug} is absent from ${file}.json`);
    }
  }
});
