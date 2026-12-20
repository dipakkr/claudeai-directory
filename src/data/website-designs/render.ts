import type { WebsiteDesign } from "./types";

const colors = ["bg", "surface", "ink", "muted", "line", "accent", "on-accent"];
export type Mode = "light" | "dark";

export function defaultMode(slug: string): Mode {
  return ["linear", "supabase", "spotify", "discord", "framer", "netflix", "raycast", "resend", "revolut"].includes(slug) ? "dark" : "light";
}

function palette(values: string[]) {
  return colors.map((key, index) => `  --${key}: ${values[index]};`).join("\n");
}

// Only authored templates are rendered. No user input is inserted into the document.
export function websiteHtml(design: WebsiteDesign, mode: Mode) {
  return `<!doctype html>
<html lang="en" data-theme="${mode}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${design.example}</title>
<style>
:root {
  color-scheme: light;
${palette(design.light)}
  --font: ${design.font};
  --display: ${design.display};
  --weight: ${design.weight};
  --radius: ${design.radius}px;
}
:root[data-theme="dark"] {
  color-scheme: dark;
${palette(design.dark)}
}
*, *::before, *::after { box-sizing: border-box; }
body, h1, h2, h3, p { margin: 0; }
body { background: var(--bg); color: var(--ink); font-family: var(--font); }
h1, h2, h3 { font-family: var(--display); font-weight: var(--weight); }
button { font: inherit; cursor: pointer; }
a { color: inherit; text-decoration: none; }
:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
${design.css.trim()}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
</style>
</head>
<body>
${design.body.trim()}
<script>
${design.js.trim()}
</script>
</body>
</html>
`;
}

export function designFile(design: WebsiteDesign, mode: Mode) {
  return `---
version: alpha
name: ${JSON.stringify(design.example)}
description: ${JSON.stringify(design.summary)}
colors:
  primary: "${design[mode][5]}"
${colors.map((key, i) => `  ${key}: "${design[mode][i]}"`).join("\n")}
typography:
  display:
    fontFamily: ${JSON.stringify(design.display)}
    fontWeight: ${design.weight}
  body:
    fontFamily: ${JSON.stringify(design.font)}
    fontWeight: 400
rounded:
  control: ${design.radius}px
spacing:
  inline: 8px
  control: 12px
  group: 24px
  section: 48px
components:
  hero:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
  caption:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    typography: "{typography.body}"
  primary-action:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
    padding: "{spacing.control}"
  selected-indicator:
    backgroundColor: "{colors.accent}"
    height: 2px
  divider:
    backgroundColor: "{colors.line}"
    height: 1px
---

# ${design.example}

${design.original ? `An original ${design.brand} design system by Claude AI Directory.` : `An independent ${design.brand}-inspired ${design.category.toLowerCase()} design study.`} ${design.summary}

## Layout and visual hierarchy

${design.rules.map((rule) => `- ${rule}`).join("\n")}

## Color and typography

Start in ${mode} mode. Keep text and action foregrounds paired with their backgrounds.
Use the system font fallbacks as written. Keep display lettering for short headings.

| CSS variable | Light | Dark |
| --- | --- | --- |
${colors.map((key, i) => `| --${key} | ${design.light[i]} | ${design.dark[i]} |`).join("\n")}

## Applying this system

Use the companion index.html as the reference for exact layout, controls and breakpoints.
Adapt its content to the project. Keep the project's own name, assets, links and product claims.
Set data-theme="${mode}" on the html element. Reuse the variables above across pages.

## Verification

- Check at 375px, 768px and 1280px. Wrap or stack content before it clips.
- Navigate each control by keyboard. Keep visible focus and meaningful accessible names.
- Support reduced motion and check text contrast in both themes.
- Confirm that every link and control has a destination or visible effect.
`;
}
