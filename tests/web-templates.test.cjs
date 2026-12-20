/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const fflate = require('fflate');

// Exercise the real Next handlers in memory, without a dev server or network.
const src = path.join(__dirname, '../src');
const modules = new Map();
function load(name, dir = src) {
  if (name === 'fflate') return fflate;
  const target = name.startsWith('@/') ? path.join(src, name.slice(2)) : path.join(dir, name);
  const file = fs.existsSync(target + '.ts') ? target + '.ts' : path.join(target, 'index.ts');
  if (modules.has(file)) return modules.get(file);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, Headers, URL, Response, TextDecoder, Uint8Array, Buffer, require: id => load(id, path.dirname(file)),
  }, { filename: file });
  modules.set(file, exports);
  return exports;
}

const { templates, templateCards, findTemplate, categories, originalSystems } = load('data/web-templates');
const { templateFiles } = load('data/web-templates/files');
const { designs, findDesign } = load('data/website-designs');
const { designFile, websiteHtml } = load('data/website-designs/render');
const { GET } = load('app/web-design/[slug]/[file]/route');
const { POST } = load('app/web-design-systems/mcp/route');
const names = ['DESIGN.md', 'SKILL.md', 'index.html'];
const origin = 'http://localhost:3000';

function request(slug, file, theme, embed = false) {
  const url = new URL('/web-design/' + slug + '/' + file, origin);
  if (theme) url.searchParams.set('theme', theme);
  if (embed) url.searchParams.set('embed', '1');
  return GET(new Request(url), { params: Promise.resolve({ slug, file }) });
}

async function tool(name, args = {}) {
  const response = await POST(new Request(origin + '/web-design-systems/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  }));
  assert.equal(response.status, 200);
  const reply = await response.json();
  assert.equal(reply.id, 1);
  return reply.result;
}

test('each web project category supplies three templates and one original design system', () => {
  assert.deepEqual([...categories].sort(), ['CRM', 'Dashboard', 'E-commerce', 'Portfolio', 'SaaS']);
  assert.equal(templates.length, 15);
  assert.equal(new Set(templates.map(t => t.slug)).size, templates.length);
  assert.equal(originalSystems.length, categories.length);
  assert.equal(designs.length, 33);
  for (const category of categories) {
    const family = templates.filter(t => t.category === category);
    assert.equal(family.length, 3);
    const system = findDesign(family[0].design.slug);
    assert.ok(system?.original && originalSystems.includes(system));
    assert.equal(system.example, family[0].example);
    assert.ok(family.every(t => t.design.slug === system.slug && t.design.brand === system.brand));
  }
  assert.equal(new Set(templates.map(t => t.design.slug)).size, originalSystems.length);
});

test('gallery cards link to the correct projects and local covers without sending full HTML', () => {
  assert.equal(templateCards.length, templates.length);
  assert.equal(new Set(templateCards.map(t => t.slug)).size, templates.length);
  for (const card of templateCards) {
    assert.match(card.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    const project = findTemplate(card.slug);
    assert.ok(project, card.slug);
    assert.equal(card.system, project.design.slug);
    for (const field of ['title', 'summary', 'example', 'category']) assert.equal(card[field], project[field]);
    assert.deepEqual([...card.components], Array.from(project.components, c => c.name));
    for (const field of ['design', 'body', 'js', 'css']) assert.ok(!(field in card));
    const cover = fs.readFileSync(path.join(src, '../public/design-previews/templates', card.slug + '.webp'));
    assert.equal(cover.toString('ascii', 8, 12), 'WEBP', card.slug);
  }
});

function checkResponse(response, type, filename) {
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type').split(';')[0], type);
  assert.equal(response.headers.get('content-disposition'), filename ? 'attachment; filename="' + filename + '"' : null);
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  const directives = response.headers.get('content-security-policy').split(/;\s*/);
  for (const required of ['sandbox allow-scripts', "default-src 'none'", "form-action 'none'", "base-uri 'none'", 'img-src data:']) {
    assert.ok(directives.includes(required), required);
  }
}

for (const project of templates) {
  const { slug, design } = project;
  test(slug + ' delivers the same standalone files via preview, download, ZIP and MCP', async () => {
    for (const theme of ['light', 'dark']) {
      const files = templateFiles(project, theme);
      assert.deepEqual(Object.keys(files).sort(), names);
      const html = files['index.html'];
      assert.equal(html, websiteHtml(design, theme));
      assert.equal(files['DESIGN.md'], designFile(design, theme));
      assert.ok(html.includes('data-theme="' + theme + '"') && html.includes(project.body.trim()));
      assert.ok(!/https?:\/\/|@import\b|<iframe\b/i.test(html.replaceAll('http://www.w3.org/2000/svg', '')), 'Unexpected external dependency');
      const scripts = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi));
      assert.equal(scripts.length, 1);
      assert.equal(scripts[0][1].trim(), project.js.trim());
      new vm.Script(scripts[0][1], { filename: slug + '.js' });

      const skill = files['SKILL.md'];
      assert.ok(skill.startsWith('---\nname: ' + slug + '\ndescription: '));
      assert.ok(project.components.length && project.tasks.length && project.integrations.length);
      for (const detail of [project.summary, project.example, design.brand, theme, 'index.html', 'DESIGN.md',
        ...project.components.flatMap(c => [c.name, c.selector, c.description]), ...project.tasks, ...project.integrations]) {
        assert.ok(detail.trim() && skill.includes(detail), 'Missing skill instruction: ' + detail);
      }

      const preview = await request(slug, 'preview', theme);
      checkResponse(preview, 'text/html');
      assert.equal(await preview.text(), html);
      const zip = await request(slug, 'source.zip', theme, true);
      checkResponse(zip, 'application/zip', slug + '.zip');
      const entries = fflate.unzipSync(new Uint8Array(await zip.arrayBuffer()));
      assert.deepEqual(Object.keys(entries).sort(), names.map(file => slug + '/' + file));
      for (const file of names) {
        const response = await request(slug, file, theme, true);
        checkResponse(response, file.endsWith('.md') ? 'text/markdown' : 'text/html', file);
        assert.equal(await response.text(), files[file]);
        assert.equal(fflate.strFromU8(entries[slug + '/' + file]), files[file]);
      }

      const bundle = await tool('get_web_template', { slug, theme });
      assert.ok(!bundle.isError);
      assert.deepEqual(bundle.content, Object.entries(files).map(([file, body]) => ({ type: 'text', text: file + '\n' + body })));
    }
  });
}

test('the component bridge runs only in embedded previews and honors allowed regions and themes', async () => {
  const project = templates[0];
  const html = templateFiles(project, 'light')['index.html'];
  for (const theme of [undefined, 'invalid']) assert.equal(await (await request(project.slug, 'preview', theme)).text(), html);
  const response = await request(project.slug, 'preview', undefined, true);
  checkResponse(response, 'text/html');
  const scripts = Array.from((await response.text()).matchAll(/<script>([\s\S]*?)<\/script>/g));
  assert.equal(scripts.length, 2);
  const listeners = {};
  const parent = {};
  const selected = [];
  const document = { documentElement: { dataset: {} }, querySelector: selector => { selected.push(selector); return null; } };
  vm.runInNewContext(scripts[1][1], {
    document, parent, location: { origin }, addEventListener: (type, callback) => { listeners[type] = callback; },
  });
  const change = { source: parent, origin, data: { region: 0, theme: 'dark' } };
  listeners.message({ ...change, source: {} });
  listeners.message({ ...change, origin: 'https://example.invalid' });
  listeners.message({ ...change, data: { region: 'body', theme: 'blue' } });
  assert.deepEqual(selected, []);
  assert.equal(document.documentElement.dataset.theme, undefined);
  listeners.message(change);
  assert.deepEqual(selected, [project.components[0].selector]);
  assert.equal(document.documentElement.dataset.theme, 'dark');
});

test('unknown slugs and files are unavailable, including inherited keys', async () => {
  for (const file of ['preview', 'source.zip', ...names]) {
    assert.equal((await request('missing-template', file)).status, 404);
  }
  for (const file of ['../index.html', 'package.json', 'constructor', 'toString', '__proto__', 'SKILL.md\nother']) {
    assert.equal((await request(templates[0].slug, file)).status, 404);
  }
});

test('MCP lists compact template cards and returns individual files with the requested theme', async () => {
  const list = await tool('list_web_templates');
  assert.deepEqual(JSON.parse(list.content[0].text), JSON.parse(JSON.stringify(templateCards)));
  const project = templates[0];
  for (const theme of [undefined, 'dark']) {
    const files = templateFiles(project, theme ?? 'light');
    for (const file of names) {
      const result = await tool('get_web_template', { slug: project.slug, file, theme });
      assert.deepEqual(result.content, [{ type: 'text', text: file + '\n' + files[file] }]);
    }
  }
});

test('MCP rejects invalid project, file and theme arguments without returning file contents', async () => {
  const slug = templates[0].slug;
  const cases = [{}, { slug: 1 }, { slug: 'missing-template' }, { slug, file: '../SKILL.md' }, { slug, file: '__proto__' },
    { slug, file: 'source.zip' }, { slug, file: null }, { slug, theme: 'other' }, { slug, extra: true }];
  const failures = [await tool('list_web_templates', { slug })];
  for (const args of cases) failures.push(await tool('get_web_template', args));
  for (const failure of failures) {
    assert.equal(failure.isError, true);
    assert.equal(failure.content.length, 1);
    assert.doesNotMatch(failure.content[0].text, /<!doctype html>|SKILL\.md|DESIGN\.md|---\n/i);
  }
});
