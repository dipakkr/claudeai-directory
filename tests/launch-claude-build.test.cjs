/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS node:test harness. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(name, imports = {}) {
  const fileName = 'src/components/launches/' + name + '.tsx';
  const code = ts.transpileModule(fs.readFileSync(fileName, 'utf8'), {
    fileName, compilerOptions: {
      module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true,
    },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: key => imports[key] ?? require(key) });
  return exports;
}
const { ClaudeBuildFields, claudeBuildDraft, claudeBuildPayload, EMPTY_CLAUDE_BUILD } = load('ClaudeBuildFields');
const render = value => renderToStaticMarkup(React.createElement(ClaudeBuildFields, {
  value, onChange: () => {}, inputClass: '', textareaClass: '',
}));

test('Claude questions are optional, public and independent from launch feedback and tags', () => {
  const draft = claudeBuildDraft({
    feedback_prompt: 'How can we improve?', maker_comment: 'Welcome!',
    tech_stack: ['React'], skills_used: ['research'],
  });
  assert.deepEqual(draft, EMPTY_CLAUDE_BUILD);
  const html = render(draft);
  assert.match(html, /optional and public/);
  assert.match(html, /Leave out API keys/);
  assert.doesNotMatch(html, /required|aria-pressed="true"/);
  assert.match(html, /id="built_with_claude"[^>]+maxLength="2000"/i);
  assert.match(html, /id="claude_stack"[^>]+maxLength="80"/i);
  assert.match(html, /id="claude_prompt"[^>]+maxLength="4000"/i);
});

test('the editor retains prompt formatting and includes the last typed tool on save', () => {
  const draft = claudeBuildDraft({
    built_with_claude: '  Checked the import flow.  ',
    claude_stack: [' Claude Code ', 'claude code', '', 'MCP'],
    claude_prompt: '  Test [function].\n  Cover empty input.\n',
  });
  const saved = claudeBuildPayload({ ...draft, custom: '  Project docs  ' });
  assert.equal(saved.built_with_claude, 'Checked the import flow.');
  assert.deepEqual([...saved.claude_stack], ['Claude Code', 'MCP', 'Project docs']);
  assert.equal(saved.claude_prompt, 'Test [function].\n  Cover empty input.');
  const edited = claudeBuildDraft(saved);
  assert.match(render(edited), /Project docs/);
  assert.deepEqual([...claudeBuildPayload({ ...edited, custom: ' mcp ' }).claude_stack], [...saved.claude_stack]);
  const cleared = claudeBuildPayload({ ...edited, story: ' ', tools: [], prompt: '\n' });
  assert.equal(cleared.built_with_claude, '');
  assert.equal(cleared.claude_prompt, '');
  assert.deepEqual([...cleared.claude_stack], []);
});

test('at twelve tools only selected chips remain available for removal', () => {
  const draft = claudeBuildDraft({ claude_stack: Array.from({ length: 12 }, (_, i) => 'Tool ' + i) });
  const html = render(draft);
  assert.match(html, /id="claude_stack"[^>]+disabled/);
  assert.match(html, /aria-pressed="false" disabled/);
  assert.doesNotMatch(html, /aria-pressed="true" disabled/);
});

function detail(fields) {
  let copyText;
  const { LaunchClaudeSection } = load('LaunchClaudeSection', {
    './LaunchSection': load('LaunchSection'),
    './launch-claude.module.css': {},
    '@/components/shared/UserMarkdown': ({ children }) => React.createElement('p', null, children),
    '@/components/directory/detail': {
      CopyButton: ({ text, label }) => {
        copyText = text;
        return React.createElement('button', null, label);
      },
    },
  });
  const project = { title: 'Example', author_name: 'Casey', feedback_prompt: 'Questions?', tech_stack: ['Python'], ...fields };
  const html = renderToStaticMarkup(React.createElement(LaunchClaudeSection, { project, useCase: 'Review a spreadsheet' }));
  return { html, copyText };
}

test('a published maker story uses the submitted stack and copies the literal multiline prompt', () => {
  const prompt = 'Check [page].\n\n  Inspect the <script> text.';
  const { html, copyText } = detail({
    id: 'creative-lounge', built_with_claude: 'I tested my app.', claude_stack: ['Claude Code', 'MCP'],
    claude_prompt: ' ' + prompt + '\n',
  });
  assert.match(html, /id="built-with-claude"/);
  assert.match(html, /How the maker used Claude/);
  assert.match(html, /I tested my app\./);
  assert.match(html, /Claude stack.*Claude Code.*MCP/);
  assert.match(html, /Maker’s prompt.*Copy prompt/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>|Suggested|Python|Questions|30-second/);
  assert.equal(copyText, prompt);
});

test('a Creative Lounge example is labeled separately from maker answers', () => {
  const { html, copyText } = detail({ id: 'creative-lounge', built_with_claude: ' ', claude_prompt: '' });
  assert.match(html, /Try it with Claude/);
  assert.match(html, /Suggested Claude stack.*Artifacts/);
  assert.match(html, /Suggested prompt/);
  assert.doesNotMatch(html, /Maker’s prompt|From the maker|Casey|Built with Claude/);
  assert.match(copyText, /30-second film/);
  assert.ok(html.includes(copyText));
});

test('legacy stories keep their attribution without an invented stack or maker prompt', () => {
  const { html, copyText } = detail({ built_with_claude: 'I tried two import layouts.' });
  assert.match(html, /I tried two import layouts\./);
  assert.match(html, /Suggested prompt/);
  assert.match(copyText, /Review a spreadsheet/);
  assert.doesNotMatch(html, /Claude stack|Python|Questions|Maker’s prompt/);
});

test('makers can share just a stack or just a prompt', () => {
  const stack = detail({ claude_stack: ['MCP'], skills_used: ['MCP', 'Research'] });
  assert.match(stack.html, /Claude stack.*MCP.*Research/);
  assert.equal(stack.html.match(/>MCP</g).length, 1);
  assert.match(stack.html, /Suggested prompt/);
  const prompt = detail({ claude_prompt: 'Review [report].' });
  assert.match(prompt.html, /From the maker.*Casey.*Maker’s prompt/);
  assert.doesNotMatch(prompt.html, /Suggested|Claude stack/);
  assert.equal(prompt.copyText, 'Review [report].');
});
