/* eslint-disable @typescript-eslint/no-require-imports -- Node test harness */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const vm = require("node:vm");
function setup() {
  const calls = [];
  const ctx = {
    exports: {}, require: () => ({ API_BASE: "http://localhost:8000/api" }),
    document: { referrer: "https://www.google.com/search?q=private" },
    location: { hostname:"localhost", pathname:"/anthropic-claude-release-timelines", search:"?token=secret" },
    sessionStorage: {getItem(){return null;},setItem(){}},
    navigator: {}, window:{}, URLSearchParams, URL, crypto, process,
    fetch: async (url, init) => calls.push([url, JSON.parse(init.body)]),
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/member-attribution.ts','utf8'), {compilerOptions:{
    module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, ctx);
  return {ctx,calls,...ctx.exports};
}
test('arrivals survive internal navigation, and only the popup dialog carries its claim', () => {
  const {ctx, calls, attribution, dialogOrigin, offerEvent} = setup();
  assert.equal(attribution().source, "Google");
  ctx.location.pathname = "/skills/afterdark-saas-site";
  const flow = offerEvent("view");
  offerEvent("claim",flow);
  assert.equal(calls.length,2);
  assert.equal(calls[0][1].flow,calls[1][1].flow);
  const result = attribution(dialogOrigin("claim",flow));
  assert.equal(result.landing,"/anthropic-claude-release-timelines");
  assert.equal(result.page,ctx.location.pathname);
  assert.equal(result.trigger,"skill_offer");
  assert.equal(attribution(dialogOrigin("download a skill")).flow,undefined);
  assert.doesNotMatch(JSON.stringify([result,calls]),/secret|private/);
});
test('private paths, storage failures and opted-out clients', () => {
  const {ctx, attribution, offerEvent, calls} = setup();
  ctx.location.pathname = "/view-as";
  ctx.sessionStorage = undefined;
  assert.equal(attribution().page, undefined);
  ctx.navigator.globalPrivacyControl = true;
  assert.equal(attribution(),undefined);
  offerEvent("view");
  assert.equal(calls.length,0);
});
