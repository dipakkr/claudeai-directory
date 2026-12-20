/* eslint-disable @typescript-eslint/no-require-imports -- node:test uses CommonJS. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const transpile = file => ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
const base = 'src/app/anthropic-claude-release-timelines/';
const registry = { exports: {} };
vm.runInNewContext(transpile(`${base}release-posts.ts`), registry);
const id = registry.exports.RELEASE_POSTS['claude-fable-5-1'].id;
const tweet = (overrides = {}) => ({
  id_str: id, text: 'Release &amp; research https://t.co/media', display_text_range: [0, 42],
  user: { name: 'Claude', screen_name: 'claudeai', profile_image_url_https: 'https://pbs.twimg.com/avatar.jpg', is_blue_verified: true },
  entities: { media: [{ indices: [23, 42] }], urls: [] },
  favorite_count: 999, conversation_count: 50,
  mediaDetails: [{ type: 'video', media_url_https: 'https://pbs.twimg.com/poster.jpg', video_info: { variants: [{ content_type: 'video/mp4', bitrate: 800, url: 'https://video.twimg.com/clip.mp4' }] } }],
  ...overrides,
});
function route(getTweet) {
  const context = { exports: {}, URL, AbortSignal, require(name) {
    if (name === 'next/server') return { NextResponse: { json: (body, options) => Response.json(body, options) } };
    if (name === 'react-tweet/api') return { getTweet };
    if (name === '../../release-posts') return registry.exports;
    throw new Error(name);
  } };
  vm.runInNewContext(transpile(`${base}posts/[id]/route.ts`), context);
  return value => context.exports.GET(null, { params: Promise.resolve({ id: value }) });
}

test('unknown post IDs never reach X', async () => {
  const get = route(() => { throw new Error('must not fetch'); });
  const response = await get('arbitrary-id');
  assert.equal(response.status, 404);
});

test('preview contains author, text and media, with no engagement footer data', async () => {
  const response = await route(async () => tweet())(id);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.account, 'claudeai');
  assert.equal(data.text, 'Release & research');
  assert.equal(data.media.type, 'video');
  assert.equal(data.media.video, 'https://video.twimg.com/clip.mp4');
  assert.equal(data.verified, true);
  assert.ok(!('favorite_count' in data));
  assert.ok(!('conversation_count' in data));
  assert.match(response.headers.get('cache-control'), /s-maxage=3600/);
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
});

test('wrong post or author is rejected instead of being attached to a release', async () => {
  for (const value of [tweet({ id_str: 'wrong' }), tweet({ user: { screen_name: 'unrelated' } })]) {
    assert.equal((await route(async () => value)(id)).status, 404);
  }
});

test('upstream failures remain a bounded fallback response', async () => {
  const response = await route(async () => { throw new Error('network'); })(id);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('non-X media hosts and unsafe URLs are not forwarded', async () => {
  const response = await route(async () => tweet({
    user: { name: 'Claude', screen_name: 'claudeai', profile_image_url_https: 'javascript:alert(1)' },
    mediaDetails: [{ type: 'photo', media_url_https: 'https://unrelated.test/image.jpg' }],
  }))(id);
  const data = await response.json();
  assert.ok(!data.avatar);
  assert.ok(!data.media);
});
