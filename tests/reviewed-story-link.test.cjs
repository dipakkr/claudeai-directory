/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function load(fileName) {
  const code = ts.transpileModule(fs.readFileSync(fileName, "utf8"), {
    fileName, compilerOptions: {
      module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
    },
  }).outputText;
  const context = { exports: {}, require, URL };
  vm.runInNewContext(code, context);
  return context.exports;
}

const { reviewedStoryUrl } = load("src/lib/launch-options.ts");
const UserMarkdown = load("src/components/shared/UserMarkdown.tsx").default;
const url = "https://example.org/docs/mcp";
const project = { app_url: "https://example.org/", status: "listed", admin_verified: true, reviewed_story_url: url };
const links = [url, url + "-other", url + "?ref=user", url + "#other", "https://other.example.org/docs/mcp"];

function rels(reviewedHref) {
  const children = links.map((href, i) => "[" + i + "](" + href + ")").join(" ");
  const html = renderToStaticMarkup(React.createElement(UserMarkdown, { reviewedHref, children }));
  return Array.from(html.matchAll(/<a [^>]*rel="([^"]*)"/g), m => m[1]);
}

test("only the exact approved link is followed, and other Markdown defaults to UGC", () => {
  const defaults = links.map(() => "nofollow ugc noopener noreferrer");
  assert.deepEqual(rels(), defaults);
  assert.deepEqual(rels(reviewedStoryUrl(project)), ["noopener noreferrer", ...defaults.slice(1)]);
});

test("review requires a listed, verified launch and a matching HTTPS origin", () => {
  for (const change of [
    { reviewed_story_url: undefined }, { status: "draft" }, { app_url: "bad" },
    { admin_verified: false, paid_listing: true }, { app_url: undefined },
    { reviewed_story_url: "https://example.org.other.org/" }, { reviewed_story_url: "https://user@example.org/" },
    { reviewed_story_url: "https://example.org:8443/docs/mcp" }, { reviewed_story_url: "/docs" },
    { app_url: "http://example.org/", reviewed_story_url: "http://example.org/docs" },
  ]) assert.equal(reviewedStoryUrl({ ...project, ...change }), undefined);
});

test("repeat mentions of a reviewed story link stay clickable without another follow", () => {
  const children = `[docs](${url}) [again](${url})`;
  const html = renderToStaticMarkup(React.createElement(UserMarkdown, { reviewedHref: url, children }));
  assert.deepEqual(Array.from(html.matchAll(/<a [^>]*rel="([^"]*)"/g), m => m[1]),
    ["noopener noreferrer", "nofollow ugc noopener noreferrer"]);
});
