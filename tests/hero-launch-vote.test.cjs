/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const code = ts.transpileModule(fs.readFileSync('src/components/launches/LaunchVoteButton.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function harness({ visited = true, compact = true } = {}) {
  const states = [];
  let cursor = 0;
  let callbacks;
  let requests = 0;
  const changes = [];
  const gates = [];
  const context = { exports: {}, require(name) {
    if (name === 'react') return { useState(initial) {
      const index = cursor++;
      if (!(index in states)) states[index] = initial;
      return [states[index], value => { states[index] = typeof value === 'function' ? value(states[index]) : value; }];
    } };
    if (name === '@tanstack/react-query') return { useQueryClient: () => ({ invalidateQueries() {} }) };
    if (name === 'sonner') return { toast: { success() {}, error() {} } };
    if (name === '@/components/auth/SignInDialog') return { useSignIn: () => ({ requireAuth: (_, run) => run({ resumed: false }) }) };
    if (name === '@/components/launches/UpvoteBox') return { useLaunchVisited: () => visited };
    if (name === '@/components/launches/UpvotePill') return { UpTriangle: 'triangle', upvotePillClass: () => 'legacy-pill' };
    if (name === '@/components/feed/UpvoteMotion') return { UpvoteCount: 'count' };
    if (name === '@/components/ui/popover') return { Popover: 'popover', PopoverAnchor: 'anchor', PopoverContent: 'content' };
    if (name === '@/hooks/use-showcase') return {
      myLaunchUpvotesQuery: { queryKey: ['mine'] }, useMyLaunchUpvotes: () => ({ data: [] }),
      useUpvoteShowcase: () => ({ isPending: false, mutate(id, handlers) { requests++; callbacks = handlers; } }),
    };
    if (name === '@/lib/auth') return { useAuth: () => ({ isAuthenticated: true }) };
    if (name === '@/lib/analytics') return { track() {} };
    if (name === '@/lib/launch-options') {
      const options = ts.transpileModule(fs.readFileSync('src/lib/launch-options.ts', 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS },
      }).outputText;
      const exports = {};
      vm.runInNewContext(options, { exports });
      return exports;
    }
    if (name === '@/lib/launch-visits') return { markLaunchVisited() {} };
    return require(name);
  } };
  vm.runInNewContext(code, context);
  const render = (overrides = {}) => {
    cursor = 0;
    return context.exports.LaunchVoteButton({
      project: { id: 'sample', title: 'Sample', upvotes: 7, app_url: 'https://example.org' },
      placement: 'home_hero', compact, onVoteStateChange: value => changes.push(value),
      onGateOpenChange: value => gates.push(value), ...overrides,
    });
  };
  const button = tree => tree.props.children[0].props.children;
  return { render, button, states, changes, gates, get requests() { return requests; },
    click() { button(render()).props.onClick({ preventDefault() {}, stopPropagation() {} }); },
    success() { callbacks.onSuccess({ voted: true, upvotes: 8 }); }, fail() { callbacks.onError(); },
  };
}

test('compact vote animates only after success and shares pending/count state', () => {
  const h = harness();
  h.click();
  assert.equal(h.requests, 1);
  assert.equal(h.states[1], 0);
  assert.equal(h.changes.at(-1).pending, true);
  assert.equal(h.button(h.render()).props.disabled, true);
  h.success();
  assert.equal(h.states[1], 1);
  assert.equal(h.changes.at(-1).count, 8);
  assert.equal(h.button(h.render()).props['aria-pressed'], true);
});

test('failed vote restores count and does not play a success animation', () => {
  const h = harness(); h.click(); h.fail();
  assert.equal(h.changes.at(-1).count, 7);
  assert.equal(h.changes.at(-1).voted, false);
  assert.equal(h.states[1], 0);
});

test('try-product gate pauses the feed without submitting a vote', () => {
  const h = harness({ visited: false }); h.click();
  assert.equal(h.requests, 0);
  assert.equal(h.gates.at(-1), true);
  h.render().props.onOpenChange(false);
  assert.equal(h.gates.at(-1), false);
});

test('loop copy respects shared voted/pending state and stays outside tab order', () => {
  const h = harness();
  const button = h.button(h.render({ voteState: { voted: true, count: 8, pending: true }, tabIndex: -1 }));
  assert.equal(button.props['aria-label'], 'Remove upvote from Sample');
  assert.equal(button.props.disabled, true);
  assert.equal(button.props.tabIndex, -1);
});

test('existing list button retains its optimistic animation', () => {
  const h = harness({ compact: false }); h.click();
  assert.equal(h.states[1], 1);
  assert.match(h.button(h.render()).props.className, /legacy-pill/);
});

test('the product visit gate honors weekly winners, paid upgrades and active voting', () => {
  const h = harness({ visited: false });
  h.click();
  const rel = props => {
    const project = { id: 'sample', status: 'listed', title: 'Sample', upvotes: 7,
      launch_week: '2026-12-16', app_url: 'https://example.org', ...props };
    const popover = h.render({ project }).props.children[1];
    return popover.props.children.props.children.find(node => node.type === 'a').props.rel;
  };
  assert.match(rel({}), /nofollow/);
  assert.match(rel({ weekly_rank: 4, weekly_winner: false }), /nofollow/);
  assert.doesNotMatch(rel({ weekly_rank: 3, weekly_winner: true }), /nofollow/);
  assert.doesNotMatch(rel({ weekly_rank: 4, paid_listing: true }), /nofollow/);
});
