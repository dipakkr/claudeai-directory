/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(fileName, imports = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, 'utf8'), {
    fileName, compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, URL, require: name => imports[name] ?? require(name) });
  return exports;
}

const mirrors = require('../src/data/launch-image-mirrors.json');
const { launchScreenshots } = load('src/lib/launch-gallery.ts', {
  './install': load('src/lib/install.ts'),
  '@/data/launch-image-mirrors.json': mirrors,
});
const first = 'https://example.org/a.jpg?image=1';
const second = 'https://example.org/a.jpg?image=2';
const logo = 'https://example.org/logo.png';

function gallery(images, fallback = [], failed = [], section = false, demos = []) {
  const { GalleryCarousel } = load('src/components/launches/GalleryCarousel.tsx', {
    './LaunchSection': load('src/components/launches/LaunchSection.tsx'),
    './gallery-carousel.module.css': {},
    react: { useEffect: () => {}, useRef: () => ({ current: null }), useState: initial => [Array.isArray(initial) ? failed : initial] },
  });
  return renderToStaticMarkup(createElement(GalleryCarousel, {
    title: 'Example', images: launchScreenshots(images, logo), fallbackImages: launchScreenshots(fallback, logo), section, demos,
  }));
}

test('the separate gallery exposes all full-size links, loads lazily and omits empty sections', () => {
  const html = gallery([first, second, first], [], [], true);
  assert.match(html, /<section id="gallery"/);
  assert.match(html, />Gallery<\/h2>/);
  assert.equal(html.match(/loading="lazy"/g).length, 2);
  assert.equal(html.match(/tabindex="0"/gi).length, 2);
  assert.match(html, /Previous media/);
  assert.match(html, /Next media/);
  assert.ok(html.indexOf('Previous media') < html.indexOf('id="launch-gallery-media"'));
  assert.ok(html.indexOf('Next media') > html.lastIndexOf('Open full-size screenshot'));
  assert.equal(gallery([first], [], [first], true), '');
});

test('the strip preserves uploaded and linked demos alongside full-size screenshots', () => {
  const { launchDemoSlides } = load('src/components/launches/DemoVideoSection.tsx', {
    '@/lib/install': load('src/lib/install.ts'),
  });
  const project = { title: 'Example', video_url: 'https://example.org/demo.mp4', demo_video_url: 'https://youtu.be/123456789ab' };
  const demos = launchDemoSlides(project);
  const html = gallery([first, second], [], [], true, demos);
  assert.match(html, /<video [^>]*controls/);
  assert.match(html, /<iframe [^>]*youtube.com\/embed\/123456789ab/);
  assert.equal(html.match(/Open full-size screenshot/g).length, 2);
  assert.match(gallery([], [], [], true, demos), /id="gallery"/);
  assert.equal(launchDemoSlides({ ...project, demo_video_url: project.video_url }).length, 1);
  assert.equal(launchDemoSlides({ demo_video_url: 'javascript:bad' }).length, 0);
  assert.match(gallery([], [], [], true, launchDemoSlides({ demo_video_url: 'https://example.org/demo' })), /Watch the demo/);
  for (const url of ['youtu.be/123456789ab', 'http://www.youtube.com/watch?v=123456789ab']) {
    assert.match(gallery([], [], [], true, launchDemoSlides({ demo_video_url: url })), /youtube.com\/embed\/123456789ab/);
  }
});

test('launch cover preserves query strings, order and unique screenshots', () => {
  const html = gallery(['  ' + first + ' ', first + '#fragment', second, logo, second], ['https://legacy.example/old.jpg']);
  assert.equal(html.match(/<img /g).length, 2);
  assert.ok(html.indexOf(first) < html.indexOf(second));
  assert.match(html, /Example screenshot 1/);
  assert.match(html, /Previous screenshot/);
  assert.match(html, /Next screenshot/);
  assert.doesNotMatch(html, /legacy\.example|logo\.png|fragment/);
  assert.equal(html.match(/rel="nofollow ugc noopener noreferrer"/g).length, 2);
  assert.equal(html.match(/<img [^>]*referrerPolicy="no-referrer"/gi).length, 2);
});

test('an unusable gallery releases its space and a single valid fallback has no arrows', () => {
  const invalid = [null, false, '  ', 'invalid', 'javascript:alert(1)', 'https://user@example.org/private', logo];
  assert.equal(gallery(invalid), '');
  assert.equal(gallery([first], [second], [first, second]), '');
  for (const html of [gallery(invalid, [second]), gallery([first], [second], [first]), gallery([second])]) {
    assert.ok(html.includes(second));
    assert.equal(html.match(/<img /g).length, 1);
    assert.doesNotMatch(html, /<button/);
  }
});

test('verified copies share one slide and keep the second address for a loading failure', () => {
  const [mirror, original] = Object.entries(mirrors)[0];
  const html = gallery([original, mirror]);
  assert.ok(html.includes(original));
  assert.doesNotMatch(html, /<button/);
  assert.ok(!html.includes(mirror));
  assert.ok(gallery([original, mirror], [], [original]).includes(mirror));
});

test('the default favorite control is a named star with the correct saved state', () => {
  for (const saved of [false, true]) {
    const FavoriteButton = load('src/components/shared/FavoriteButton.tsx', {
      '@tanstack/react-query': { useQueryClient: () => ({}) },
      '@/components/auth/SignInDialog': { useSignIn: () => ({}) },
      '@/lib/auth': { useAuth: () => ({ isAuthenticated: true }) },
      '@/lib/utils': { cn: (...classes) => classes.filter(Boolean).join(' ') },
      '@/hooks/use-bookmarks': {
        useOptionalBookmarks: () => ({ data: saved ? [{ target_type: 'showcase', target_id: 'example' }] : [] }),
        useAddBookmark: () => ({}), useRemoveBookmark: () => ({}),
      },
    }).default;
    const html = renderToStaticMarkup(createElement(FavoriteButton, { targetType: 'showcase', targetId: 'example' }));
    const label = saved ? 'Remove from favorites' : 'Add to favorites';
    assert.ok(html.includes('aria-label="' + label + '"') && html.includes('title="' + label + '"'));
    assert.ok(html.includes('aria-pressed="' + saved + '"'));
    assert.match(html, /lucide-star/);
    assert.equal(html.includes('fill-current'), saved);
    assert.doesNotMatch(html, /<span/);
  }
});
