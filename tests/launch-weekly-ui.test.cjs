/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(file, apps = [], imports = {}) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const context = { exports: {}, process: { env: {} }, URL, URLSearchParams, requestAnimationFrame: () => {}, require(name) {
    if (Object.hasOwn(imports, name)) return imports[name];
    if (name === './LaunchReview') return load('src/app/launches/submit/LaunchReview.tsx', [], {
      '@/components/shared/UserMarkdown': ({ children }) => React.createElement('div', null, children),
    });
    if (name === '@/components/launches/ClaudeBuildFields') return load('src/components/launches/ClaudeBuildFields.tsx');
    if (name === '@/lib/launch-options') return load('src/lib/launch-options.ts');
    if (name === '@/lib/launch-weeks') return load('src/lib/launch-weeks.ts');
    if (name === '@/lib/weekly-badge') return load('src/lib/weekly-badge.ts');
    if (name === './WeeklyLaunchBadge') return load('src/components/dashboard/WeeklyLaunchBadge.tsx');
    if (name === '@/lib/directory') return { faviconFor: () => null };
    if (name === '@/lib/auth') return { useAuth: () => ({ isAuthenticated: true, isLoading: false, user: { id: 'owner' } }) };
    if (name === '@/hooks/use-showcase') return new Proxy({}, { get: (_, key) =>
      key === 'useMyShowcaseProjects' ? () => ({ data: apps }) : () => ({})
    });
    if (name === '@/components/launches/LinkUpgradeDialog') return { LinkUpgradeDialog: () => 'Upgrade dialog' };
    if (name === 'next/link') return require(name);
    if (name.startsWith('@/') || name.startsWith('.')) return {};
    return require(name);
  } };
  vm.runInNewContext(code, context);
  return context.exports;
}

const { LaunchRows } = load('src/components/dashboard/Panels.tsx');
const queued = { id: 'project', title: 'Sample', status: 'queued', scheduled_at: '2026-12-16T00:00:00Z' };
const active = { ...queued, status: 'listed', launch_week: '2026-12-16', upvotes: 100, weekly_upvotes: 5 };
const row = app => renderToStaticMarkup(React.createElement(LaunchRows, { apps: [app] }));

// Exercise the actual entry handlers without a browser, session or network.
function launchEntryFixture({ apps, finishSlug, submit, uploads } = {}) {
  function hooks() {
    const values = [];
    let cursor = 0;
    return {
      render(component, props) { cursor = 0; return component(props); },
      useMemo: compute => compute(),
      useState(initial) {
        const i = cursor++;
        if (!(i in values)) values[i] = initial;
        return [values[i], value => { values[i] = typeof value === 'function' ? value(values[i]) : value; }];
      },
    };
  }
  const pageHooks = hooks(), inputHooks = hooks();
  const auth = { isAuthenticated: false, isLoading: false, user: null };
  const calls = { prompts: [], lookups: [], errors: [] };
  let resolveLookup, rejectLookup;
  const entry = load('src/app/launches/submit/LaunchStart.tsx', [], {
    react: inputHooks,
    '@/components/auth/SignInDialog': { useSignIn: () => ({ openSignIn: reason => calls.prompts.push(reason) }) },
  });
  const Submit = load('src/app/launches/submit/SubmitLaunchClient.tsx', [], {
    react: pageHooks,
    './LaunchStart': entry,
    '@/lib/auth': { useAuth: () => auth },
    '@/lib/analytics': { track() {} },
    sonner: { toast: { error: message => calls.errors.push(message) } },
    '@/hooks/use-showcase': {
      useSubmitShowcaseProject: () => ({ mutate: submit ?? (() => assert.fail('Entry must never submit a listing')) }),
      useLaunchAutofill: () => ({ mutateAsync: url => {
        calls.lookups.push(url);
        return new Promise((resolve, reject) => { resolveLookup = resolve; rejectLookup = reject; });
      } }),
      useLaunchAiDraft: () => ({}), useAiDraftConfig: () => ({}), useUploadConfig: () => ({ data: { enabled: uploads, limits: {} } }),
      useMyShowcaseProjects: () => apps ?? { data: [active] },
    },
  }).default;
  function find(node, predicate) {
    if (!React.isValidElement(node)) return;
    if (predicate(node)) return node;
    for (const child of React.Children.toArray(node.props.children)) {
      const result = find(child, predicate);
      if (result) return result;
    }
  }
  const page = () => pageHooks.render(Submit, { finishSlug });
  const controls = () => {
    const hero = find(page(), node => node.type === entry.LaunchEntry);
    const input = find(entry.LaunchEntry(hero.props), node => typeof node.props.onManual === 'function');
    return inputHooks.render(input.type, input.props);
  };
  return { auth, calls, controls, page, find,
    finishLookup: result => resolveLookup(result), failLookup: () => rejectLookup(new Error('Offline')) };
}

test('signed-out URL entry opens sign-in in place and the signed-in Continue prepares review only', async () => {
  const f = launchEntryFixture();
  const enter = value => f.find(f.controls(), n => n.type === 'input').props.onChange({ target: { value } });
  const proceed = () => f.find(f.controls(), n => n.type === 'form').props.onSubmit({ preventDefault() {} });
  enter('http://example.test/app');
  proceed();
  assert.deepEqual(f.calls.prompts, ['launch your app']);
  assert.deepEqual(f.calls.lookups, []);
  f.auth.isAuthenticated = true;
  f.auth.user = { id: 'owner' };
  assert.equal(f.find(f.controls(), n => n.type === 'input').props.value, 'http://example.test/app');
  enter('an invalid url');
  proceed();
  assert.equal(f.calls.errors.length, 1);
  assert.deepEqual(f.calls.lookups, []);
  enter('http://example.test/app');
  proceed();
  assert.deepEqual(f.calls.lookups, ['http://example.test/app']);
  assert.ok(f.find(f.page(), n => n.type?.name === 'LaunchReading'));
  f.failLookup();
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(f.find(f.page(), n => n.props.children === 'Review your launch'));
  assert.ok(f.find(f.page(), n => n.type === 'p' && String(n.props.children).includes("couldn't read")));
  assert.equal(f.find(f.page(), n => n.props.id === 'app_url').props.value, 'http://example.test/app');
});

test('manual entry reaches real review even if the saved-launch lookup failed', () => {
  const f = launchEntryFixture({ apps: { isError: true }, finishSlug: 'saved' });
  f.auth.isAuthenticated = true;
  f.auth.user = { id: 'owner' };
  assert.ok(f.find(f.page(), n => n.props.children === 'Try again'));
  f.find(f.controls(), n => n.type === 'input').props.onChange({ target: { value: 'example.test' } });
  f.find(f.controls(), n => n.props.children === 'Fill it in manually').props.onClick();
  assert.deepEqual(f.calls.lookups, []);
  assert.ok(f.find(f.page(), n => n.props.children === 'Review your launch'));
  assert.equal(f.find(f.page(), n => n.props.id === 'app_url').props.value, 'https://example.test');
  assert.ok(f.find(f.page(), n => n.props.id === 'maker_comment'));
});

test('signed-in makers can start a new URL alongside existing launches and review returned website metadata', async () => {
  const f = launchEntryFixture();
  f.auth.isAuthenticated = true;
  f.auth.user = { id: 'owner' };
  assert.ok(f.find(f.page(), n => n.type?.name === 'MyLaunches' && n.props.apps[0].id === active.id));
  f.find(f.controls(), n => n.type === 'input').props.onChange({ target: { value: 'example.test' } });
  f.find(f.controls(), n => n.type === 'form').props.onSubmit({ preventDefault() {} });
  assert.deepEqual(f.calls.lookups, ['https://example.test']);
  f.finishLookup({ name: 'Fixture name', description: 'Fixture description' });
  await new Promise(resolve => setImmediate(resolve));
  const review = f.page();
  assert.ok(f.find(review, n => n.props.children === 'Review your launch'));
  assert.equal(f.find(review, n => n.props.id === 'title').props.value, 'Fixture name');
  assert.equal(f.find(review, n => n.props.id === 'description').props.value, 'Fixture description');
});

test('new saved drafts offer badge or checkout and a return URL cannot grant entry', () => {
  const draft = {id: 'project', title: 'Sample', app_url: 'https://example.test', status: 'pending_badge', entry_required: true};
  function render(app, payment) {
    const Submit = load('src/app/launches/submit/SubmitLaunchClient.tsx', [app], {
      '@/components/ui/dialog': {Dialog: () => null, DialogContent: 'div', DialogTitle: 'h2', DialogDescription: 'p'},
    }).default;
    return renderToStaticMarkup(React.createElement(Submit, { finishSlug: app.id, payment }));
  }
  assert.match(row(draft), /launches\/submit\?finish=project/);
  assert.match(render(draft), /Launch without a badge.*\$29 once.*Upgrade dialog.*Add our badge.*Free/s);
  assert.match(render(draft, 'cancelled'), /Checkout cancelled.*Upgrade dialog/s);
  assert.match(render(draft, 'success'), /Waiting for payment confirmation/);
  assert.doesNotMatch(render(draft, 'success'), /is scheduled|Upgrade dialog/);
  assert.doesNotMatch(render({...draft, entry_required: false}), /Upgrade dialog/);
  assert.match(render({...queued, paid_listing: true}, 'success'), /payment is confirmed/);
});

test('the queue confirmation and dashboard show the scheduled date without a public share link', () => {
  const Submit = load('src/app/launches/submit/SubmitLaunchClient.tsx', [queued]).default;
  const confirmation = renderToStaticMarkup(React.createElement(Submit, { finishSlug: queued.id }));
  assert.match(confirmation, /Sample is scheduled/);
  for (const html of [confirmation, row(queued)]) {
    assert.match(html, /Wed, Dec 16, 2026 at 00:00 UTC/);
    assert.match(html, /href="\/launches\/project\/edit"/);
    assert.doesNotMatch(html, /href="\/launches\/project"|Upgrade dialog|Add our badge|Complete listing|Share on X/);
  }
});

test('an active launch links to its week without a checkout', () => {
  const html = row(active);
  assert.match(html, /href="\/launches\?week=2026-12-16"/);
  assert.match(html, /Voting closes Wednesday/);
  assert.doesNotMatch(html, /Upgrade dialog/);
});

test('weekly list renders detail and voting separately and keeps archived scores with their week', () => {
  const navigation = { useRouter: () => ({}) };
  const board = load('src/app/launches/WeeklyBoard.tsx', [], { 'next/navigation': navigation });
  const list = load('src/components/launches/LaunchListRow.tsx', [], {
    '@/lib/launch-theme': load('src/lib/launch-theme.ts'),
    './LaunchLogoImage': load('src/components/launches/LaunchLogoImage.tsx'),
  });
  const Showcase = load('src/app/launches/ShowcaseClient.tsx', [], {
    './WeeklyBoard': board,
    './LaunchReach': () => React.createElement('section', { 'aria-label': 'Directory activity' }),
    '@/components/launches/LaunchListRow': list,
    '@/components/launches/LaunchVoteButton': { LaunchVoteButton: ({ project }) =>
      React.createElement('button', { type: 'button' }, `Upvote ${project.title}`) },
    'next/navigation': navigation,
    '@/hooks/use-debounce': { useDebounce: value => value },
    '@tanstack/react-query': { useInfiniteQuery: ({ initialData }) => ({ data: initialData }) },
  }).default;
  const current = '2026-12-16';
  const past = '2026-12-09';
  const project = { id: 'a/b c', title: 'Current app', description: 'Full description', tagline: 'Short pitch',
    category: 'Web app', topics: ['Design', 'Design'], author_name: 'Detail page maker', boardRank: 4, releaseWeek: current };
  const archived = { ...project, category: null, topics: [], releaseWeek: past, weekly_rank: 1, upvotes: 999 };
  const html = renderToStaticMarkup(React.createElement(Showcase, {
    builderPreview: true, initialFilters: { week: 'all', search: '', topic: '', filter: 'all' },
    summary: { current_week: current, next_launch_at: '2026-12-23T00:00:00Z' },
    initialData: { board: { current, selected: 'all', weeks: [past], liveCount: 1, previousCount: 2 },
      items: [project, { ...archived, id: 'zero', title: 'Recorded zero', status: 'listed', launch_week: '2025-01-01', weekly_winner: true, weekly_upvotes: 0 },
        { ...archived, id: 'unknown', title: 'Unavailable score', weekly_upvotes: null }] },
  }));
  const rows = html.match(/<li\b[^>]*data-launch-impression=[^>]*>.*?<\/li>/gs);
  assert.equal(rows.length, 3);
  assert.match(rows[0], /href="\/launches\/a%2Fb%20c"/);
  assert.match(rows[0], /aria-labelledby="launch-title-a%2Fb%20c"/);
  assert.match(rows[0], /id="launch-title-a%2Fb%20c".*?Rank .*?4\..*?Current app<\/h3>/);
  assert.match(rows[0], /Short pitch<\/p>.*?>Web app<.*?>Design<.*?<\/a>.*?<button/);
  assert.equal(rows[0].split('>Design<').length - 1, 1);
  assert.doesNotMatch(html, /Detail page maker|999/);
  assert.match(rows[1], /#1 Launch of the Week/);
  assert.doesNotMatch(rows[0] + rows[2], /Launch of the Week/);
  assert.match(rows[1], /0<span[^>]*> weekly upvotes/);
  assert.doesNotMatch(rows[2], /weekly upvotes|Claude app/);
  for (const row of rows.slice(1)) assert.doesNotMatch(row, /<button/);
  assert.doesNotMatch(html, /aria-label="(?:Search launches|Filter launches|Browse launch weeks|Launch leaderboards)"|All previous weeks/);
  assert.match(html, /<h2>This week<small>Dec 16 – 22, 2026<\/small><\/h2>/);
  assert.match(html, /<h2>Last week<small>Dec 9 – 15, 2026<\/small><\/h2>/);
  assert.match(html, /id="leaderboard"/);
  assert.match(html, /Outside the weekly competition, more upvotes rank higher. Ties favor verified badges, then earlier listings\./);
  const resources = html.match(/<aside[^>]*aria-labelledby="launch-preparation".*?<\/aside>/s)[0];
  assert.match(resources, /Prepare your launch/);
  assert.equal((resources.match(/<a /g) || []).length, 3);
  const previews = [...resources.matchAll(/<img [^>]*src="([^"]+)"/g)];
  assert.equal(previews.length, 3);
  for (const [, src] of previews) assert.ok(fs.existsSync('public' + src), src);
  assert.ok(resources.includes('href="/web-design/startup-launch"'));
  assert.ok(resources.includes('href="/skills/product-interface-og?example=product-interface-og-01"'));
  assert.match(html, /href="\/skills\/motion-product-demo\?example=motion-product-demo-01"/);
  for (const week of [past, current]) assert.ok(!html.includes(`/launches?week=${week}#leaderboard`));
});

test('launch header offers a direct mobile submission link alongside the guide trigger', () => {
  const { LaunchInfo } = load('src/app/launches/LaunchInfo.tsx', [], {
    '@/components/ui/dialog': { Dialog: React.Fragment, DialogTrigger: 'button', DialogContent: () => null },
  });
  const html = renderToStaticMarkup(React.createElement(LaunchInfo, { summary: { next_launch_at: '2026-12-23T00:00:00Z' } }));
  assert.match(html, /<a[^>]*href="\/launches\/submit"[^>]*>Submit a launch<\/a>/);
  assert.match(html, /<button[^>]*>.*?How it works<\/button>/);
});

test('final standings use the frozen week score and only eligible listings have the upgrade action', () => {
  const winner = row({ ...active, weekly_rank: 3, weekly_winner: true });
  assert.match(winner, /Finished #3 with 5 upvotes/);
  assert.match(winner, /Permanent dofollow link active/);
  assert.doesNotMatch(winner, /Upgrade dialog/);
  const fourth = { ...active, weekly_rank: 4, weekly_winner: false };
  assert.match(row(fourth), /one-time payment of \$29/);
  assert.match(row(fourth), /Upgrade dialog/);
  assert.doesNotMatch(row({ ...fourth, paid_listing: true }), /Upgrade dialog/);
});

test('the dashboard offers the earned badge only for finalized, public top-three launches', () => {
  const winner = { ...active, launch_week: '2025-12-03', weekly_winner: true, weekly_rank: 1 };
  for (const rank of [1, 2, 3]) {
    const html = row({ ...winner, weekly_rank: rank });
    assert.match(html, new RegExp('Built with Claude · Weekly launch #' + rank));
    assert.match(html, /src="\/badge\/project\?style=weekly&amp;theme=dark"/);
    assert.match(html, /Feature your badge/);
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /aria-label="Badge theme"/);
    assert.match(html, /Download SVG/);
    assert.match(html, /Copy HTML/);
    assert.match(html, /Markdown/);
    assert.match(html, /<textarea[^>]+readOnly/);
    assert.match(html, /role="status"/);
    assert.doesNotMatch(html, /Upgrade dialog/);
  }
  for (const app of [
    queued, active,
    { ...winner, launch_week: null },
    { ...winner, weekly_winner: false },
    { ...winner, weekly_rank: 4 },
    { ...winner, status: 'rejected' },
  ]) {
    assert.doesNotMatch(row(app), /Feature your badge|style=weekly|Download SVG/);
  }
});

test('both embed formats link to the same launch, with no user-defined markup or rank parameters', () => {
  const { weeklyBadgeLinks } = load('src/components/dashboard/WeeklyLaunchBadge.tsx');
  const app = { ...active, id: 'a/b c(d)', title: 'App "><script>', launch_week: '2025-12-03' };
  const site = 'https://www.claudeai.directory';
  const slug = 'a%2Fb%20c%28d%29';
  for (const theme of ['light', 'dark']) {
    const { HTML, Markdown, image, alt } = weeklyBadgeLinks({ app, rank: 2 }, theme);
    assert.equal(image, '/badge/' + slug + '?style=weekly&theme=' + theme);
    assert.equal(alt, 'Built with Claude · Weekly launch #2 on Claude AI Directory · Dec 3 – 9, 2025');
    assert.equal(Markdown, '[![' + alt + '](' + site + image + ')](' + site + '/launches/' + slug + ')');
    assert.ok(HTML.includes('href="' + site + '/launches/' + slug + '"'));
    assert.ok(HTML.includes('src="' + site + image.replace('&', '&amp;') + '"'));
    assert.match(HTML, /width="288" height="80"/);
    assert.doesNotMatch(HTML, /<script>/);
  }
});

function reviewFixture(uploads = false) {
  const submissions = [];
  const f = launchEntryFixture({ uploads, submit: payload => submissions.push(payload) });
  f.auth.isAuthenticated = true;
  f.auth.user = { id: 'owner' };
  const find = predicate => f.find(f.page(), predicate);
  const field = id => find(n => n.props.id === id);
  const component = name => find(n => n.type?.name === name);
  const change = (id, value) => field(id).props.onChange({ target: { value } });
  const next = () => find(n => n.type === 'form').props.onSubmit({ preventDefault() {} });
  const go = index => component('ReviewSteps').props.onSelect(index);
  const stage = () => component('ReviewSteps').props.current;
  f.find(f.controls(), n => n.props.children === 'Fill it in manually').props.onClick();
  return { submissions, find, field, component, change, next, go, stage };
}

test('four review stages protect required fields and allow optional Claude answers to be empty', () => {
  const f = reviewFixture();
  const nav = f.component('ReviewSteps');
  const html = renderToStaticMarkup(nav);
  assert.equal(html.match(/<button/g).length, 4);
  assert.match(html, /aria-current="step".*The basics.*Media.*Comment &amp; Claude.*Preview/);
  f.go(3);
  assert.equal(f.field('app_url').props['aria-invalid'], true);
  f.change('app_url', 'example.test');
  f.next();
  assert.equal(f.field('title').props['aria-invalid'], true);
  f.change('title', 'Example');
  f.next();
  assert.equal(f.field('description').props['aria-invalid'], true);
  f.change('description', 'A description');
  f.next();
  assert.equal(f.stage(), 1);
  f.go(3);
  assert.equal(f.stage(), 2);
  assert.equal(f.field('maker_comment').props['aria-invalid'], true);
  const combined = f.find(n => n.type?.name === 'FormSection' && n.props.index === 2);
  assert.ok(React.Children.toArray(combined.props.children).some(n => n.type?.name === 'ClaudeBuildFields'));
  f.change('maker_comment', 'Too short');
  f.next();
  assert.equal(f.stage(), 2);
  f.change('maker_comment', 'I built this for writers. What would you change?');
  f.next();
  assert.equal(f.stage(), 3);
  assert.equal(f.submissions.length, 0);
  assert.match(renderToStaticMarkup(f.component('FinalPreview')), /No build details added/);
  const pricing = renderToStaticMarkup(f.component('LaunchPricing'));
  assert.match(pricing, /Verified website badge.*Free.*top three.*free.*Launch without a badge.*\$29 one-time.*premium dofollow/s);
  assert.doesNotMatch(pricing, /button|checkout/i);
});

test('preview edits preserve the comment, feed setting, media and Claude answers in the launch draft payload', () => {
  const f = reviewFixture();
  f.change('app_url', 'example.test');
  f.change('title', 'Test launch');
  f.change('description', 'Original description');
  f.next();
  f.change('images', 'https://example.test/screen.png');
  f.next();
  const comment = 'I built this to help teams with release planning.';
  f.change('maker_comment', comment);
  f.find(n => n.props.type === 'checkbox').props.onChange({ target: { checked: false } });
  f.component('ClaudeBuildFields').props.onChange({ story: 'Used Claude for review', tools: ['MCP'], custom: 'Claude Code', prompt: 'Review the notes' });
  f.next();
  const first = f.component('FinalPreview');
  const html = renderToStaticMarkup(first);
  assert.match(html, /Test launch.*screen.png.*release planning.*Only on your launch page.*Used Claude for review.*Claude Code.*Review the notes/s);
  first.props.onEdit(2);
  assert.equal(f.stage(), 2);
  assert.equal(f.field('maker_comment').props.value, comment);
  assert.equal(f.component('ClaudeBuildFields').props.value.prompt, 'Review the notes');
  f.go(1);
  assert.equal(f.field('images').props.value, 'https://example.test/screen.png');
  f.go(0);
  f.change('description', 'Updated description');
  f.go(3);
  const draft = f.component('FinalPreview').props.draft;
  assert.equal(draft.description, 'Updated description');
  assert.equal(draft.share_to_feed, false);
  assert.equal(draft.app_url, 'https://example.test');
  assert.deepEqual([...draft.claude_stack], ['MCP', 'Claude Code']);
  assert.equal(f.submissions.length, 0);
  f.next();
  assert.equal(f.submissions.length, 1);
  assert.deepEqual(f.submissions[0], draft);
  assert.ok(!('paid_listing' in draft) && !('weekly_rank' in draft));
});

test('a pending screenshot blocks preview and its finished URL stays in the draft across steps', () => {
  const f = reviewFixture(true);
  f.change('app_url', 'https://example.test');
  f.change('title', 'Test launch');
  f.change('description', 'Review changes');
  f.next();
  const upload = f.find(n => n.props.kind === 'screenshot');
  upload.props.onBusyChange(true);
  f.go(3);
  assert.equal(f.stage(), 1);
  assert.equal(f.find(n => n.props.type === 'submit').props.disabled, true);
  upload.props.onChange(['https://example.test/cover.png']);
  upload.props.onBusyChange(false);
  f.go(0);
  f.go(2);
  f.change('maker_comment', 'Which step should I explain in more detail?');
  f.next();
  assert.deepEqual([...f.component('FinalPreview').props.draft.gallery_images], ['https://example.test/cover.png']);
  assert.equal(f.submissions.length, 0);
});

test('detail hero awards a finalized first place only, and keeps the lower maker section', async () => {
  const weeks = load('src/lib/launch-weeks.ts');
  const current = weeks.launchSchedule().current_week;
  const closed = new Date(Date.parse(current) - 7 * 86400000).toISOString().slice(0, 10);
  const base = { id: 'fixture', title: 'Fixture', status: 'listed', listed_at: closed,
    author_id: 'member', author_username: 'maker', author_name: 'Example Maker', upvotes: 100 };
  const result = { launch_week: closed, weekly_rank: 1, weekly_winner: true };
  const empty = () => null;
  const children = props => props.children;
  const launches = {
    LaunchSection: props => React.createElement('section', { id: props.id }, props.children),
    launchDemoSlides: () => [], FaviconBox: empty, UpvoteBox: empty, UpvoteSummary: empty,
    OwnerEditButton: empty, OverviewSection: empty, SimilarProductsCarousel: empty, Chip: children,
  };
  async function detail(fields) {
    const page = load('src/app/launches/[slug]/page.tsx', [], {
      '@/lib/api-server': { fetchApi: async path => path === '/showcase/fixture' ? { ...base, ...fields } : [] },
      '@/components/directory/DirectoryShell': { __esModule: true, default: children, directoryLayoutEnabled: true },
      '@/lib/launch-gallery': { launchScreenshots: () => [] },
      '@/components/launches': launches,
      '@/components/launches/LaunchClaudeSection': { LaunchClaudeSection: empty },
      '@/components/launches/OwnerNofollowNotice': { OwnerNofollowNotice: empty },
      '@/components/launches/MakerPhoto': { MakerPhoto: empty },
      '@/components/launches/LaunchDiscussion': empty,
      '@/components/shared/FavoriteButton': empty,
      '@/components/tracking/ViewTracker': { ViewTracker: empty },
    });
    const html = renderToStaticMarkup(await page.default({ params: Promise.resolve({ slug: base.id }) }));
    assert.match(html, /id="maker"[\s\S]*?href="\/u\/maker"[^>]*>Example Maker/);
    const hero = html.match(/<header\b[\s\S]*?<\/header>/)[0];
    assert.doesNotMatch(hero, /Made by|No weekly award was recorded/);
    return hero;
  }
  const winner = await detail(result);
  assert.match(winner, /#1 Launch of the Week/);
  assert.ok(winner.includes('href="/launches?week=' + closed + '"'));
  for (const fields of [{ ...result, launch_week: current }, { ...result, weekly_winner: false }, {}]) {
    assert.doesNotMatch(await detail(fields), /Launch of the Week|Finished #1/);
  }
});
