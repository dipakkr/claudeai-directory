/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const context = { exports: {}, URL };
vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/install.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, context);
const { resolveMcpInstall, resolvePluginInstall } = context.exports;

test("a remote address alone never counts as a verified installation", () => {
  const endpoint = "https://example.org/mcp";
  const input = { slug: "sample", connectionUrl: endpoint, transport: "http", setupUrl: "https://example.org/guide" };
  const install = { method: "mcp_http", mcp_name: "sample", url: endpoint, transport: "http" };
  for (const status of [null, "needs_review", "unverified", "broken"]) {
    const result = resolveMcpInstall({ ...input, install: status && { ...install, status } });
    assert.equal(result.verified, false);
    assert.equal(result.setupUrl, input.setupUrl);
    assert.equal(result.command, undefined);
  }
  const reviewed = resolveMcpInstall({ ...input, install: { ...install, status: "verified" } });
  assert.equal(reviewed.verified, true);
  assert.equal(reviewed.url, endpoint);
});

test("a published path cannot override a changed or unreviewed skill or agent", () => {
  const match = { marketplaceSource: "example/registry", marketplaceName: "example", pluginName: "report", ours: true };
  const install = { method: "plugin_marketplace", status: "verified", plugin_name: "report" };
  assert.equal(resolvePluginInstall({ install, match }).verified, true);
  assert.equal(resolvePluginInstall({ install, match: null }).verified, false);
  for (const override of [{ status: "needs_review" }, { status: "broken" }, { method: "manual" }, { plugin_name: "old-name" }]) {
    assert.equal(resolvePluginInstall({ install: { ...install, ...override }, match }).verified, false);
  }
});
