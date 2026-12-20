/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Compile the actual catalog, renderers and Next route without starting a server.
const src = path.join(__dirname, '../src');
const modules = new Map();
function load(name, dir = src) {
  const target = name.startsWith('@/') ? path.join(src, name.slice(2)) : path.join(dir, name);
  const file = fs.existsSync(target + '.ts') ? target + '.ts' : path.join(target, 'index.ts');
  if (modules.has(file)) return modules.get(file);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, URL, Headers, Response, require: id => load(id, path.dirname(file)),
  }, { filename: file });
  modules.set(file, exports);
  return exports;
}

const { designs, listings, appDesigns, appListings, findDesign } = load('data/website-designs');
const { websiteHtml, designFile, defaultMode } = load('data/website-designs/render');
const { GET } = load('app/web-design-systems/[slug]/[file]/route');
const { GET: getApp } = load('app/apps/[slug]/[file]/route');
const tokens = ['bg', 'surface', 'ink', 'muted', 'line', 'accent', 'on-accent'];
const allDesigns = [...designs, ...appDesigns];

test('website brands are discoverable by their canonical names and lowercase slugs', () => {
  const brands = [
    'Linear', 'Stripe', 'Notion', 'Airbnb', 'Spotify', 'Netflix', 'OpenAI', 'Claude',
    'Perplexity', 'Vercel', 'Supabase', 'Cursor', 'Raycast', 'Framer', 'Figma', 'Resend',
    'ElevenLabs', 'Mercury', 'Ramp', 'Slack', 'Discord', 'Duolingo', 'Revolut', 'Coinbase', 'Apple',
  ];
  for (const brand of brands) {
    const slug = brand.toLowerCase();
    assert.equal(findDesign(slug)?.brand, brand);
    assert.equal(listings.find(row => row.slug === slug)?.brand, brand);
  }
});

test('each design has one unique brand, route and matching public listing', () => {
  assert.equal(new Set(allDesigns.map(d => d.slug)).size, allDesigns.length);
  assert.equal(new Set(allDesigns.map(d => d.brand.trim().toLowerCase())).size, allDesigns.length);
  assert.equal(listings.length, designs.length);
  assert.equal(appListings.length, appDesigns.length);
  for (const design of allDesigns) {
    const app = appDesigns.includes(design);
    assert.match(design.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(design.brand.trim() && design.example.trim());
    assert.equal(findDesign(design.slug, app ? 'apps' : 'web-design-systems'), design);
    assert.equal(findDesign(design.slug, app ? 'web-design-systems' : 'apps'), undefined);
    const card = (app ? appListings : listings).find(item => item.slug === design.slug);
    assert.equal(card?.brand, design.brand);
    assert.equal(card.example, design.example);
    assert.equal(card.category, design.category);
    assert.equal(card.summary, design.summary);
    for (const suffix of ['.webp', '-small.webp']) {
      const image = fs.readFileSync(path.join(src, '../public/design-previews', design.slug + suffix));
      assert.equal(image.toString('ascii', 8, 12), 'WEBP', design.slug);
    }
    assert.ok(design.rules.length && design.rules.every(rule => rule.trim()));
    for (const palette of [design.light, design.dark]) {
      assert.equal(palette.length, tokens.length, design.slug);
      for (const color of palette) assert.match(color, /^#[0-9a-f]{6}$/i, design.slug);
    }
  }
});

test('website previews and downloads use the same default theme and support both overrides', async () => {
  for (const design of designs) {
    for (const theme of [undefined, 'light', 'dark']) {
      const mode = theme ?? defaultMode(design.slug);
      const html = websiteHtml(design, mode);
      for (const file of ['preview', 'index.html', 'DESIGN.md']) {
        const response = await request(design.slug, file, theme);
        assert.equal(response.status, 200, design.slug);
        assert.equal(await response.text(), file === 'DESIGN.md' ? designFile(design, mode) : html);
      }
    }
  }
});

function checkOffline(html) {
  const ids = new Set(Array.from(html.matchAll(/\sid=["']([^"']+)["']/gi), match => match[1]));
  const attributes = /\s(?:href|xlink:href|src|srcset|poster|action|formaction)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  const references = Array.from(html.matchAll(attributes), m => m[1] ?? m[2] ?? m[3]);
  for (const [, url] of html.matchAll(/\burl\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) references.push(url);
  for (const ref of references) {
    if (ref.startsWith('data:')) continue;
    assert.ok(ref.startsWith('#') && ids.has(ref.slice(1)), 'External or missing target: ' + ref);
  }
  // The SVG namespace in createElementNS is an identifier, not a network request.
  assert.doesNotMatch(html.replaceAll('http://www.w3.org/2000/svg', ''), /https?:\/\/|@import\b|<iframe\b/i);
  assert.doesNotMatch(html, /\b(?:fetch|import|WebSocket|XMLHttpRequest|EventSource|sendBeacon)\s*\(/);
}

for (const design of allDesigns) {
  test(design.slug + ' exports offline HTML and matching DESIGN.md in both themes', () => {
    for (const mode of ['light', 'dark']) {
      const html = websiteHtml(design, mode);
      const md = designFile(design, mode);
      assert.equal(html.match(/<html\b[^>]*\bdata-theme="([^"]+)"/)?.[1], mode);
      assert.ok(design.body.trim() && html.includes(design.body.trim()));
      assert.ok(design.css.trim() && html.includes(design.css.trim()));
      checkOffline(html);
      const scripts = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi));
      assert.equal(scripts.length, 1);
      assert.ok(scripts[0][1].trim());
      assert.equal(scripts[0][1].trim(), design.js.trim());
      new vm.Script(scripts[0][1], { filename: design.slug + '.js' }); // Parse only.

      const light = html.match(/:root\s*{([^}]+)}/)[1];
      const dark = html.match(/:root\[data-theme="dark"\]\s*{([^}]+)}/)[1];
      const frontMatter = md.split('\n---\n')[0].split('\n');
      for (const [i, token] of tokens.entries()) {
        assert.ok(light.includes('--' + token + ': ' + design.light[i] + ';'), token);
        assert.ok(dark.includes('--' + token + ': ' + design.dark[i] + ';'), token);
        assert.ok(frontMatter.includes('  ' + token + ': "' + design[mode][i] + '"'), token);
      }
      const rules = md.split('## Layout and visual hierarchy\n')[1].split('\n## ')[0].trim();
      assert.equal(rules, design.rules.map(rule => '- ' + rule).join('\n'));
    }
  });
}

function request(slug, file, theme, catalog = 'web-design-systems') {
  const url = new URL('https://example.invalid/' + catalog + '/' + slug + '/' + file);
  if (theme) url.searchParams.set('theme', theme);
  const handler = catalog === 'apps' ? getApp : GET;
  return handler(new Request(url), { params: Promise.resolve({ slug, file }) });
}

test('app previews and downloads match the selected app and reject website slugs', async () => {
  for (const app of appDesigns) {
    for (const file of ['preview', 'index.html', 'DESIGN.md']) {
      const response = await request(app.slug, file, 'dark', 'apps');
      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-security-policy'), /sandbox allow-scripts/);
      assert.equal(await response.text(), file === 'DESIGN.md' ? designFile(app, 'dark') : websiteHtml(app, 'dark'));
    }
    assert.equal((await request(app.slug, 'preview')).status, 404);
  }
  assert.equal((await request('apple', 'preview', 'light', 'apps')).status, 404);
});

test('Apple preview is sandboxed and downloads exactly match the selected theme', async () => {
  const apple = findDesign('apple');
  assert.equal(apple.brand, 'Apple');
  assert.equal(defaultMode('apple'), 'light');
  for (const file of ['preview', 'index.html', 'DESIGN.md']) {
    const response = await request('apple', file, 'dark');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-disposition'), file === 'preview' ? null : 'attachment; filename="' + file + '"');
    assert.match(response.headers.get('content-type'), file === 'DESIGN.md' ? /^text\/markdown/ : /^text\/html/);
    const policy = response.headers.get('content-security-policy');
    assert.match(policy, /sandbox allow-scripts;/);
    assert.match(policy, /default-src 'none'/);
    assert.equal(await response.text(), file === 'DESIGN.md' ? designFile(apple, 'dark') : websiteHtml(apple, 'dark'));
  }
  const fallback = await request('apple', 'preview', 'invalid');
  assert.equal(await fallback.text(), websiteHtml(apple, 'light'));
});

test('gallery Escape handling stays inside sandboxed gallery previews', async () => {
  for (const file of ['preview', 'index.html', 'DESIGN.md']) {
    const url = new URL('https://example.invalid/web-design-systems/apple/' + file + '?gallery=1');
    const response = await GET(new Request(url), { params: Promise.resolve({ slug: 'apple', file }) });
    assert.match(response.headers.get('content-security-policy'), /sandbox allow-scripts;/);
    const html = await response.text();
    if (file === 'preview') {
      assert.match(html, /close-design-preview/);
      assert.match(html, /dialog\[open\]/);
    } else {
      assert.equal(html, await (await request('apple', file)).text());
    }
  }
  assert.doesNotMatch(await (await request('apple', 'preview')).text(), /close-design-preview/);
});

test('download route rejects unknown brands and arbitrary filenames', async () => {
  assert.equal((await request('no-such-brand', 'preview')).status, 404);
  for (const file of ['../index.html', 'script.js', 'DESIGN.md\nother']) {
    assert.equal((await request('apple', file)).status, 404);
  }
});

test('usage prompts and terminal downloads follow the selected website, theme and serving origin', () => {
  const { websiteUsage } = load('data/website-designs/usage');
  for (const design of designs) {
    for (const mode of ['dark', 'light']) {
      const origin = mode === 'dark' ? 'http://localhost:3000' : 'https://www.claudeai.directory';
      const usage = websiteUsage(origin, design.slug, design.brand, mode);
      assert.equal(usage.endpoint, origin + '/web-design-systems/mcp');
      assert.ok(usage.clients.every(item => item.config.includes(usage.endpoint)));
      assert.ok(usage.setup.includes(usage.endpoint) && usage.setup.includes(design.slug));
      assert.ok(usage.setup.includes('list_website_designs'));
      for (const prompt of [usage.apply, usage.offline]) {
        assert.ok(prompt.includes(design.brand) && prompt.includes(mode));
      }
      assert.ok(usage.command.startsWith('mkdir ' + design.slug + '-design &&\n'));
      for (const file of ['DESIGN.md', 'index.html']) {
        assert.ok(usage.command.includes(origin + '/web-design-systems/' + design.slug + '/' + file + '?theme=' + mode));
        assert.ok(usage.command.includes('-o ' + usage.folder + '/' + file));
        assert.ok(usage.offline.includes(usage.folder + '/' + file));
      }
    }
  }
});
