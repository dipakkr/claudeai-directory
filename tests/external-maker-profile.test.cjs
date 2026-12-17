/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync("src/lib/launch-options.ts", "utf8");
const context = { exports: {}, URL };
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, context);
const { externalMakerProfile } = context.exports;
const maker = { admin_verified: true, show_author_profile: true, author_profile_url: "https://example.org/maker/" };

test("link only reviewed, opted-in external profiles and preserve member attribution", () => {
  assert.equal(externalMakerProfile(maker).href, maker.author_profile_url);
  assert.equal(externalMakerProfile({ ...maker, show_author_profile: undefined }), null);
  assert.equal(externalMakerProfile({ ...maker, admin_verified: false }), null);
  assert.equal(externalMakerProfile({ ...maker, author_id: "member" }), null);
});

test("reject missing, malformed, non-HTTPS and credential-bearing URLs", () => {
  for (const author_profile_url of [undefined, "bad url", "//example.org", "http://example.org", "javascript:alert(1)", "https://name@example.org"]) {
    assert.equal(externalMakerProfile({ ...maker, author_profile_url }), null);
  }
});
