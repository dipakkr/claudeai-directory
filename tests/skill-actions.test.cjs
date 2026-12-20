/* eslint-disable @typescript-eslint/no-require-imports -- Isolated node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const compiled = new Map();
function load(file, imports = {}, env = {}) {
  if (!compiled.has(file)) compiled.set(file, ts.transpileModule(fs.readFileSync('src/' + file, 'utf8'), {
    fileName: file, compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText);
  const exports = {};
  vm.runInNewContext(compiled.get(file), {
    exports, require(name) {
      if (name === 'react/jsx-runtime') return require(name);
      assert.ok(name in imports, 'unmocked import ' + name);
      return imports[name];
    }, ...env,
  }, { filename: file });
  return exports;
}

const flush = () => new Promise(resolve => setImmediate(resolve));
function nodes(node) {
  if (!node?.props) return [];
  return [node, ...[node.props.children].flat(Infinity).flatMap(nodes)];
}
const hooks = { useEffect() {}, useRef: current => ({ current }), useState: value => [value, () => {}] };
const slug = 'example-skill';
const skill = { slug, package: 'cad-example', name: 'Example', access: 'purchased', downloadable: true };

function fixture() {
  const events = [], google = [], posts = [], steps = [];
  const window = {
    op: (op, event, props) => { steps.push(op); events.push([event, { ...props }]); },
    gtag: (op, event, props) => google.push([event, { ...props }]),
    setTimeout() {}, dispatchEvent: () => steps.push('refresh'),
  };
  const analytics = load('lib/analytics.ts', {}, {
    window, process: { env: { NODE_ENV: 'production' } }, fetch: async url => posts.push(url),
  });
  const imports = {
    react: hooks, 'lucide-react': {}, '@/lib/analytics': analytics,
    '@/components/auth/SignInDialog': { useSignIn: () => ({ requireAuth: (_, work) => work() }) },
  };
  function commerce({ token = 'secret', status = 200, type = 'application/zip', size = 5, failure } = {}) {
    return load('lib/studio-commerce.ts', {
      './api': { API_BASE: 'https://example.invalid', api: { getToken: () => token }, ApiError: Error },
      './analytics': analytics, '@/data/studio/pack-downloads.json': { default: [{ slug: 'pack' }] },
    }, {
      window, CustomEvent: class {}, URL: { createObjectURL: () => 'blob:test' },
      fetch: async () => ({
        status, ok: status < 300, json: async () => ({}), headers: { get: () => type },
        blob: async () => { if (failure === 'body') throw Error(); steps.push('body'); return { size }; },
      }),
      document: { body: { appendChild() {} }, createElement: () => ({
        click() { if (failure === 'click') throw Error(); steps.push('click'); }, remove() {},
      }) },
    });
  }
  return { events, google, posts, steps, window, analytics, imports, commerce };
}

test('one ZIP start per handoff, including deliberate repeat downloads, without secrets or ranking posts', async () => {
  const f = fixture();
  const { downloadSkill } = f.commerce();
  for (const surface of ['skill_detail', 'install_dialog', 'library']) {
    await downloadSkill(slug, surface);
    assert.deepEqual(f.steps.splice(0), ['body', 'click', 'track', 'refresh']);
    assert.deepEqual(f.events.at(-1), ['skill_action', {
      resource_type: 'skill', resource_id: slug, action: 'zip_download_started', surface,
    }]);
  }
  assert.deepEqual(f.google, f.events);
  assert.deepEqual(f.posts, []);
  assert.equal(f.events.length, 3);
});

test('no skill actions on missing auth, denial, partial, invalid, failed or empty responses, blocked clicks or packs', async () => {
  const f = fixture();
  for (const options of [{ token: null }, { status: 401 }, { status: 403 }, { status: 206 },
    { type: 'text/html' }, { size: 0 }, { failure: 'body' }, { failure: 'click' }]) {
    await assert.rejects(f.commerce(options).downloadSkill(slug));
  }
  await f.commerce().downloadSkill('pack');
  f.analytics.trackSkillAction('bad?token=secret', 'like_added', 'skill_detail');
  assert.deepEqual(f.steps, ['body', 'body', 'body', 'click', 'refresh']);
  assert.deepEqual(f.events, []);
});

test('engagement tracks only confirmed changes, including undo, never retries, old responses or failures', async () => {
  const f = fixture();
  for (const kind of ['like', 'bookmark']) for (const active of [true, false]) {
    for (const changed of [true, false, undefined, 'denied']) {
      let request;
      const states = [{ owner: 'private', slug, data: {
        liked: !active, bookmarked: !active, like_count: 0, bookmark_count: 0,
      } }];
      const Engagement = load('app/studio/Engagement.tsx', {
        ...f.imports, './commerce.module.css': { default: {} },
        '@/lib/auth': { useAuth: () => ({ user: { id: 'private' } }) },
        react: { ...hooks, useState: value => [states.shift() ?? value, () => {}] },
        '@/lib/studio-commerce': { commerceError: () => 'error', studioRequest: async (...args) => {
          request = args;
          if (changed === 'denied') throw Error();
          return { changed };
        } },
      }).default;
      const buttons = nodes(Engagement({ slug })).filter(n => n.type === 'button');
      buttons[kind === 'like' ? 0 : 1].props.onClick();
      await flush();
      assert.equal(request[0], '/skills/' + slug + '/' + kind);
      assert.equal(request[3], 'PUT');
      assert.equal(request[1][kind === 'like' ? 'liked' : 'saved'], active);
      assert.deepEqual(f.events.splice(0), changed === true ? [['skill_action', {
        resource_type: 'skill', resource_id: slug, surface: 'skill_detail', action: kind + (active ? '_added' : '_removed'),
      }]] : []);
    }
  }
});

test('directory bookmarks ignore non-skills, unchanged records and missing cached targets', () => {
  const f = fixture();
  const items = ['skill', 'plugin'].map(target_type => ({ id: target_type, target_type, target_id: slug }));
  const hooks = load('hooks/use-bookmarks.ts', {
    ...f.imports, '@/lib/api': {}, '@tanstack/react-query': {
      useMutation: options => options,
      useQueryClient: () => ({ getQueryData: () => items, invalidateQueries() {} }),
    },
  });
  const add = hooks.useAddBookmark(), remove = hooks.useRemoveBookmark();
  for (const item of items) {
    add.onSuccess({ changed: true }, item);
    add.onSuccess({ changed: false }, item);
    remove.onSuccess(undefined, item.id, remove.onMutate(item.id));
  }
  remove.onSuccess(undefined, 'unknown', remove.onMutate('unknown'));
  assert.deepEqual(f.events, ['bookmark_added', 'bookmark_removed'].map(action => ['skill_action', {
    resource_type: 'skill', resource_id: slug, action, surface: 'directory',
  }]));
});

test('library separates intent, ZIP start and successful prompt copy, without including the prompt', async () => {
  const f = fixture();
  const Library = load('app/studio/library/Library.tsx', {
    ...f.imports, 'next/link': { default: 'a' }, '../StudioBreadcrumb': { default: 'nav' },
    '../commerce.module.css': { default: {} }, '@/lib/studio-commerce': f.commerce(),
    '../useCommerce': { useCommerce: () => ({ user: { id: 'private' }, library: { skills: [skill] } }) },
  }, { navigator: { clipboard: { writeText: async () => {} } } }).default;
  const buttons = nodes(Library({})).filter(n => n.type === 'button');
  for (const b of buttons) { b.props.onClick(); await flush(); }
  assert.deepEqual(f.events.map(([name, props]) => [name, props.surface]), [
    ['skill_download_intent', 'library'], ['skill_action', 'library'], ['skill_setup_copied', 'library'],
  ]);
  assert.deepEqual(f.events[2][1], { resource_id: slug, method: 'prompt', agent: 'generic', kind: 'skill', surface: 'library' });
});

test('standalone guide and controlled dialog do not double-track, terminal copies require clipboard success', async () => {
  const f = fixture();
  let denied = true;
  const Card = load('app/studio/SkillRuntimeCard.tsx', {
    ...f.imports, './runtime.module.css': { default: {} }, '@/components/ui/dialog': {},
    '@/data/studio/runtime': { hostIcons: {}, skillHosts: { claude: { name: 'Claude Code' } },
      skillRuntime: () => ({ hosts: ['claude'], tools: [], generation: [] }) },
  }, { navigator: { clipboard: { writeText: async () => { if (denied) throw Error(); } } } }).default;
  const open = tree => nodes(tree).find(n => n.props['aria-label'] === 'Install in Claude Code').props.onClick();
  open(Card({ skill }));
  const tree = Card({ skill, setup: { host: 'claude', select() {}, prompt: 'private', command: 'private' } });
  open(tree);
  const terminal = nodes(tree).find(n => n.props.command);
  const copy = nodes(terminal.type(terminal.props)).find(n => n.type === 'button').props.onClick;
  await copy();
  assert.equal(f.events.length, 1);
  denied = false;
  await copy();
  assert.deepEqual(f.events, [
    ['skill_setup_opened', { resource_id: slug, agent: 'claude', action: 'open', surface: 'standalone_guide' }],
    ['skill_setup_copied', { resource_id: slug, agent: 'claude', method: 'terminal', kind: 'skill', surface: 'install_dialog' }],
  ]);
  assert.deepEqual(f.posts, []);
});

test('directory skill guidance stays separate from verified install clicks and plugin actions', () => {
  const f = fixture();
  let opens = 0;
  const { InstallActions } = load('components/directory/InstallPanel.tsx', {
    ...f.imports, '@/components/directory/detail': {}, '@/lib/recent': {},
    '@/components/shared/FavoriteButton': { default: 'aside', favoriteTargetType: kind => kind },
  });
  for (const [kind, verified] of [['skill', false], ['skill', true], ['plugin', false]]) {
    const tree = InstallActions({ kind, resolution: { verified }, resourceId: slug, onInstall: () => opens++ });
    nodes(tree).find(n => n.type === 'button').props.onClick();
  }
  assert.equal(opens, 3);
  assert.deepEqual(f.events, [
    ['skill_setup_opened', { resource_id: slug, agent: 'generic', action: 'open', surface: 'directory' }],
    ['install_clicked', { resource_id: slug, resource_type: 'skill' }],
  ]);
  assert.equal(f.posts.length, 1);
  assert.match(f.posts[0], /\/events$/);
});

test('blocked analytics never interrupts a successful handoff or the UI refresh', async () => {
  const f = fixture();
  f.window.op = () => { throw Error('blocked'); };
  await f.commerce().downloadSkill(slug);
  assert.deepEqual(f.steps, ['body', 'click', 'refresh']);
});
