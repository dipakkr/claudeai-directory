/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const fileName = 'src/app/explore/submit/ArtifactForm.tsx';
const { outputText } = ts.transpileModule(fs.readFileSync(fileName, 'utf8') + '\nexport { readForm };', {
  fileName, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
});
const lib = {};
const catalog = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/explore/public-artifacts.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports: catalog, URLSearchParams });
vm.runInNewContext(outputText, { exports: lib, require: id => id === '../public-artifacts' ? catalog : {}, URL, URLSearchParams, FormData: Map });
function read(artifact_url, overrides = {}) {
  return lib.readForm(Object.entries({
    artifact_url, format: 'web-apps', title: 'Test app', description: 'Interactive sample', permission: 'on', ...overrides,
  }), [{ id: 'web-apps' }]);
}

test('artifact form preserves public URL case, accepts both Claude paths, project and X links', () => {
  for (const url of [
    'https://claude.ai/artifact/7d2vF74H3Hu16kgBFdMyhG',
    'https://claude.ai/artifact/00000000-0000-4000-8000-000000000000',
    'https://claude.ai/public/artifacts/example-id/',
    'https://example.com/tool', 'https://x.com/trq212/status/2080710971228918066',
  ]) {
    const { errors, payload } = read(url);
    assert.deepEqual(Object.keys(errors), []);
    assert.equal(payload.artifact_url, url.replace(/\/$/, ''));
    assert.equal(payload.format, 'web-apps');
    assert.equal(payload.permission, true);
  }
});

test('private links, missing ids and extra path segments stay invalid, and threads require a share link', () => {
  for (const suffix of ['chat/private', 'artifact/', 'artifact/id/edit', 'artifact/id#private', 'artifact/id?token=secret']) {
    assert.ok(read('https://claude.ai/' + suffix).errors.artifact_url);
  }
  const error = read('https://claude.ai/chat/private').errors.artifact_url;
  assert.ok(error.includes('claude.ai/artifact/') && error.includes('claude.ai/public/artifacts/'));
  assert.ok(read('https://example.com', { thread_url: 'https://claude.ai/artifact/test' }).errors.thread_url);
  assert.equal(read('https://example.com', { thread_url: 'https://claude.ai/share/test' }).errors.thread_url, undefined);
});

test('curated suggestions strip safe tracking labels and preserve case in the submitted URL', () => {
  const url = 'https://claude.ai/artifact/7d2vF74H3Hu16kgBFdMyhG';
  const tracked = url + '/?utm_source=copy&utm_medium=link&utm_campaign=Explore%20tools';
  assert.equal(catalog.findPublicArtifact(tracked).title, 'Noise Lab');
  assert.equal(catalog.findPublicArtifact(tracked).description, undefined);
  const { payload, errors } = read(tracked);
  assert.deepEqual(Object.keys(errors), []);
  assert.equal(payload.artifact_url, url);
  const cable = catalog.findPublicArtifact('https://claude.ai/artifact/EK419Htg3LQpG5iAgeusoR?utm_source=clipboard');
  assert.equal(cable.title, 'San Francisco Cable Cars in 3D');
  assert.match(cable.description, /1873 to today/);
  assert.equal(cable.creator, '@chris (Anthropic)');
  assert.equal(catalog.findPublicArtifact(url.toLowerCase()), undefined);
  assert.equal(catalog.findPublicArtifact('https://claude.ai/artifact/unknown'), undefined);
});

test('tracking labels never authorize private or mixed links for suggestions or submission', () => {
  const url = 'https://claude.ai/artifact/7d2vF74H3Hu16kgBFdMyhG?utm_source=copy';
  for (const suffix of ['&%74oken=secret', ';token=secret', '#private', '&redirect=other', '%26token%3Dprivate', '&signature=secret']) {
    assert.equal(catalog.findPublicArtifact(url + suffix), undefined);
    assert.ok(read(url + suffix).errors.artifact_url);
  }
});
