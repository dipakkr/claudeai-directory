/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function load(fileName, imports = {}) {
  const source = ts.transpileModule(fs.readFileSync(fileName, "utf8"), {
    fileName, compilerOptions: {
      module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
    },
  }).outputText;
  const context = { exports: {}, require: key => imports[key] || require(key), URL, process };
  vm.runInNewContext(source, context);
  return context.exports;
}
const BlogMarkdown = load("src/components/blog/BlogMarkdown.tsx", {
  "@/lib/blog": load("src/lib/blog.ts"),
}).default;
const site = "https://example.org/";
const docs = site + "docs/mcp";
const urls = [site, site + "pricing", docs, docs, site, docs + "?ref=more", "https://example.com/", "/launches/example"];
const content = urls.map((u, i) => `[link ${i}](${u})`).join(" ");
const followed = "noopener noreferrer";
const skipped = "nofollow noopener noreferrer";

function render(props) {
  const html = renderToStaticMarkup(React.createElement(BlogMarkdown, { content, ...props }));
  return Array.from(html.matchAll(/<a href="([^"]+)"([^>]*)>/g), m => m[2].match(/rel="([^"]*)"/)?.[1]);
}
test("editorial restrictions allow one occurrence per exact URL on each render", () => {
  const props = { followedUrls: [site, docs] };
  const expected = [followed, skipped, followed, skipped, skipped, skipped, skipped, undefined];
  assert.deepEqual(render(props), expected);
  assert.deepEqual(render(props), expected);
  assert.deepEqual(render({ followedUrls: [] }), [...Array(7).fill(skipped), undefined]);
});
test("ordinary articles and community articles keep their separate defaults", () => {
  assert.deepEqual(render({}), [...Array(7).fill(followed), undefined]);
  assert.deepEqual(render({ community: true, followedUrls: [site, docs] }),
    [...Array(7).fill("nofollow ugc noopener noreferrer"), undefined]);
});
