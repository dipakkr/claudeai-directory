/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function load(file, imports = {}, globals = {}) {
  const code = ts.transpileModule(fs.readFileSync("src/" + file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const context = { exports: {}, URL, URLSearchParams, ...globals, require(name) {
    if (name in imports) return imports[name];
    if (name === "next/link") return "a";
    if (name.startsWith("@/") || name.startsWith(".")) return {};
    return require(name);
  } };
  vm.runInNewContext(code, context);
  return context.exports;
}

const options = load("lib/launch-options.ts");
const quota = { free_limit: 3, free_used: 3, free_remaining: 0, currency: "usd", amount: 4000, enabled: true };
const draft = { id: "tool", title: "Tool", status: "pending_badge", payment_required: true };
const render = (Component, props) => renderToStaticMarkup(createElement(Component, props));

function finish(app, data = quota, viewOnly = false) {
  const hooks = new Proxy({
    useMyShowcaseProjects: () => ({ data: [app] }),
    useLaunchQuota: () => ({ data }),
  }, { get: (target, name) => target[name] || (() => ({})) });
  const imports = {
    "@/lib/launch-options": options,
    "@/lib/auth": { useAuth: () => ({ isAuthenticated: true, user: { id: "maker" }, viewOnly }) },
    "@/hooks/use-showcase": hooks,
    "@/components/layout/Header": () => null,
    "@/components/layout/Footer": () => null,
    "@/components/ui/dialog": { Dialog: () => null, DialogContent: "div", DialogTitle: "h2", DialogDescription: "p" },
  };
  imports["./LaunchPayment"] = load("app/launches/submit/LaunchPayment.tsx", imports);
  const Submit = load("app/launches/submit/SubmitLaunchClient.tsx", imports).default;
  return render(Submit, { finishSlug: app.id });
}

test("the third launch has both free options, the fourth requires payment, and live tools keep badge upgrades", () => {
  const free = finish({ ...draft, payment_required: false }, { ...quota, free_remaining: 1, free_used: 2 });
  assert.match(free, /Verify and go live/);
  assert.match(free, /Publish with a nofollow link/);
  for (const payment_required of [true, false, undefined]) {
    const paid = finish({ ...draft, payment_required });
    assert.match(paid, /Continue to payment · \$40/);
    assert.doesNotMatch(paid, /Verify and go live|Publish with a nofollow link/);
  }
  const live = finish({ ...draft, status: "listed" });
  assert.match(live, /Verify badge/);
  assert.doesNotMatch(live, /Continue to payment/);
});

test("a paid draft never offers free publication if checkout is unavailable, mispriced, or read-only", () => {
  for (const html of [finish(draft, { ...quota, enabled: false }), finish(draft, { ...quota, amount: 2900 }), finish(draft, quota, true)]) {
    assert.match(html, /Checkout is/);
    assert.doesNotMatch(html, /Continue to payment|Verify and go live|Publish with a nofollow link/);
  }
});

test("paid submissions and optional upgrades open separate Stripe checkout flows", async () => {
  const calls = [], redirects = [];
  let url = "https://checkout.stripe.com/c/pay/example";
  const { openLaunchCheckout } = load("lib/launch-checkout.ts", {
    "@/lib/api": { api: { post: async path => { calls.push(path); return { url }; } } },
  }, { window: { location: { assign: target => redirects.push(target) } } });
  await openLaunchCheckout("publish", "new tool");
  await openLaunchCheckout("upgrade", "old-tool");
  assert.deepEqual(calls, ["/sponsors/launch-publish/new%20tool/checkout", "/sponsors/launch-upgrade/old-tool/checkout"]);
  assert.deepEqual(redirects, [url, url]);
  url = "https://example.test/";
  await assert.rejects(openLaunchCheckout("publish", "tool"), /Invalid checkout URL/);
  assert.equal(redirects.length, 2);
});

test("a successful return URL only reports publication after the API confirms it", async () => {
  const params = new URLSearchParams("publish=success&launch=tool");
  let query, data, response = { upgraded: true, published: false };
  const { LinkUpgradeResult } = load("components/launches/LinkUpgradeResult.tsx", {
    "next/navigation": { useSearchParams: () => params },
    "@tanstack/react-query": { useQuery: value => { query = value; return { data }; }, useQueryClient: () => ({}) },
    "@/lib/api": { api: { get: async path => { assert.equal(path, "/sponsors/launch-publish/tool/status"); return response; } } },
  });
  assert.match(render(LinkUpgradeResult), /Waiting for Stripe/);
  data = await query.queryFn();
  assert.doesNotMatch(render(LinkUpgradeResult), /launch is live/);
  response = { published: true };
  data = await query.queryFn();
  assert.match(render(LinkUpgradeResult), /launch is live/);
  params.set("publish", "cancelled");
  assert.match(render(LinkUpgradeResult), /Checkout cancelled/);
  assert.equal(query.enabled, false);
});
