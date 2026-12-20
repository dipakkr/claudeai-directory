/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const code = ts.transpileModule(fs.readFileSync('src/components/dashboard/SettingsPanel.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  return [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
}

function settings(viewOnly = false) {
  const user = { username: 'example', name: 'Imported name', linkedin: 'legacy-link' };
  const updates = [];
  const state = [];
  let cursor;
  const imports = {
    react: {
      useState(init) {
        const i = cursor++;
        if (!(i in state)) state[i] = typeof init === 'function' ? init() : init;
        return [state[i], value => { state[i] = typeof value === 'function' ? value(state[i]) : value; }];
      },
      useCallback: fn => fn, useMemo: fn => fn(), useRef: current => ({ current }),
    },
    '@/lib/auth': { useAuth: () => ({ viewOnly, updateProfile: async patch => {
      updates.push({ ...patch });
      Object.assign(user, patch);
    } }) },
    '@/lib/profile-options': { countryOptions: () => [], PROFESSIONS: [] },
    'next/navigation': { useRouter: () => ({ refresh() {} }) },
    '@tanstack/react-query': { useQueryClient: () => ({ invalidateQueries() {} }) },
    sonner: { toast: { success() {} } },
  };
  const context = { exports: {}, require: name => imports[name] ?? (name.startsWith('react/') ? require(name) : {}) };
  vm.runInNewContext(code, context);
  function render() {
    cursor = 0;
    const all = nodes(context.exports.SettingsPanel({ user }));
    return {
      name: all.find(n => n.props?.id === 'display-name').props,
      save: all.find(n => n.type === 'button' && n.props.children.includes('Save changes')).props,
      discard: all.find(n => n.type === 'button' && n.props.children === 'Discard')?.props,
    };
  }
  return { render, updates, change: value => render().name.onChange({ target: { value } }) };
}

test('display name saves independently of the username and existing links', async () => {
  const panel = settings();
  assert.equal(panel.render().name.value, 'Imported name');
  panel.change('  Example Studio  ');
  await panel.render().save.onClick();
  assert.deepEqual(panel.updates, [{ name: 'Example Studio' }]);
  assert.equal(panel.render().name.value, 'Example Studio');
  assert.equal(panel.render().save.disabled, true);
});

test('blank names, discarded changes and read-only views cannot change the saved name', async () => {
  const panel = settings();
  panel.change('   ');
  assert.equal(panel.render().save.disabled, true);
  await panel.render().save.onClick();
  panel.render().discard.onClick();
  assert.equal(panel.render().name.value, 'Imported name');
  assert.deepEqual(panel.updates, []);
  const viewer = settings(true);
  viewer.change('Another name');
  assert.equal(viewer.render().save.disabled, true);
  await viewer.render().save.onClick();
  assert.deepEqual(viewer.updates, []);
});
