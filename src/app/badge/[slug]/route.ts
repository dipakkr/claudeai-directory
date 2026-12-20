// Embeddable launch badges: /badge/{slug}?style=launched|upvotes|minimal|weekly&theme=light|dark
// Served as SVG so makers can drop an <img> on their site or a README. The
// surrounding link (not this image) is what badge verification looks for.

import { fetchApi } from "@/lib/api-server";
import { formatLaunchWeek } from "@/lib/launch-weeks";
import { weeklyAwardRank } from "@/lib/weekly-badge";
import type { ShowcaseProject } from "@/types";

type Theme = "light" | "dark";

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif";

const THEMES = {
  light: { bg: "#FFFFFF", border: "#E7E1D8", eyebrow: "#8A7F72", text: "#1F1B17", divider: "#EFE9E1" },
  dark: { bg: "#1C1A17", border: "#3A352F", eyebrow: "#A89C8E", text: "#F7F3EE", divider: "#34302A" },
} as const;

/** Coral rounded square with a white spark, echoing the site logo. */
function mark(x: number, y: number, size: number) {
  const c = size / 2;
  const r = size * 0.28;
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i;
    return `<line x1="${c}" y1="${c}" x2="${(c + Math.cos(a) * r).toFixed(2)}" y2="${(c + Math.sin(a) * r).toFixed(2)}"/>`;
  }).join("");
  return `<g transform="translate(${x} ${y})">
    <rect width="${size}" height="${size}" rx="${size * 0.26}" fill="url(#cad-coral)"/>
    <g stroke="#FFF4EC" stroke-width="${(size * 0.09).toFixed(2)}" stroke-linecap="round">${spokes}</g>
  </g>`;
}

const DEFS = `<defs><linearGradient id="cad-coral" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F79E6B"/><stop offset="1" stop-color="#DE5B3B"/></linearGradient></defs>`;

function launchedSvg(theme: Theme, upvotes: number | null) {
  const t = THEMES[theme];
  const withCount = upvotes !== null;
  const width = withCount ? 262 : 220;
  const height = 54;
  const count = withCount
    ? `<line x1="210" y1="12" x2="210" y2="42" stroke="${t.divider}"/>
       <path d="M236 17 l6 8 h-12 z" fill="${t.text}"/>
       <text x="236" y="41" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="700" fill="${t.text}">${upvotes}</text>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Listed on Claude AI Directory">
  ${DEFS}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${t.bg}" stroke="${t.border}"/>
  ${mark(12, 11, 32)}
  <text x="54" y="23" font-family="${FONT}" font-size="9" font-weight="600" letter-spacing="0.9" fill="${t.eyebrow}">LISTED ON</text>
  <text x="54" y="41" font-family="${FONT}" font-size="15" font-weight="700" fill="${t.text}">Claude AI Directory</text>
  ${count}
</svg>`;
}

function minimalSvg(theme: Theme) {
  const t = THEMES[theme];
  const width = 196;
  const height = 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Listed on Claude AI Directory">
  ${DEFS}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="${t.bg}" stroke="${t.border}"/>
  ${mark(6, 5, 18)}
  <text x="31" y="18" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${t.text}">Listed on claudeai.directory</text>
</svg>`;
}

const MEDALS = {
  1: { glint: "#FFF4C6", metal: "#EFB342", edge: "#A35F09", ink: "#6C3703" },
  2: { glint: "#F5FAFF", metal: "#BCCADE", edge: "#697E9D", ink: "#37455F" },
  3: { glint: "#FFE3C2", metal: "#E59963", edge: "#A05029", ink: "#6B2D12" },
};

function weeklySvg(theme: Theme, rank: 1 | 2 | 3, week: string) {
  const t = THEMES[theme];
  const m = MEDALS[rank];
  const dates = formatLaunchWeek(week);
  // Keep both years in the accessible label. The visible range needs just the end year.
  const period = dates.replace(/(?:, \d{4})? – /, "–");
  const muted = theme === "dark" ? "#CAC3BC" : "#615B56";
  const laurel = `<path d="M34 65C15 58 10 35 21 21" stroke="url(#metal)" stroke-width="1.3" fill="none"/>
    <path fill="url(#metal)" d="M20 23Q20 15 28 13Q27 20 20 23M17 31Q10 26 15 19Q19 25 17 31M17 34Q17 26 24 24Q24 30 17 34M16 42Q9 38 10 30Q16 34 16 42M17 44Q15 37 22 32Q23 39 17 44M19 52Q11 50 9 42Q17 45 19 52M20 52Q17 47 22 42Q25 48 20 52M25 60Q15 60 13 53Q19 53 25 60M27 60Q21 55 25 49Q31 55 27 60M35 65Q26 70 20 63Q27 62 35 65M35 65Q29 62 30 56Q37 59 35 65"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="80" viewBox="0 0 288 80" role="img" aria-label="Built with Claude · Weekly #${rank} · ${dates} · claudeai.directory">
  ${DEFS}
  <defs>
    <linearGradient id="metal" x2="0.45" y2="1">
      <stop stop-color="${m.edge}"/><stop offset=".24" stop-color="${m.metal}"/>
      <stop offset=".45" stop-color="${m.glint}"/><stop offset=".69" stop-color="${m.metal}"/><stop offset="1" stop-color="${m.edge}"/>
    </linearGradient>
    <radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="44" cy="40" r="75">
      <stop stop-color="${m.metal}" stop-opacity=".22"/><stop offset="1" stop-color="${m.metal}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x=".5" y=".5" width="287" height="79" rx="12" fill="${t.bg}" stroke="${t.border}"/>
  <rect x=".5" y=".5" width="287" height="79" rx="12" fill="url(#glow)"/>
  ${laurel}<g transform="translate(88 0) scale(-1 1)">${laurel}</g>
  <circle cx="44" cy="40" r="20" fill="url(#metal)" stroke="${m.edge}"/>
  <circle cx="44" cy="40" r="17.5" fill="none" stroke="${m.edge}" stroke-opacity=".6"/>
  <g font-family="${FONT}">
    <text x="44" y="48" font-size="23" font-weight="800" text-anchor="middle" fill="${m.ink}">${rank}</text>
    <text x="90" y="26" font-size="18" font-weight="700" letter-spacing="-.5" fill="${t.text}">Built with Claude</text>
    <text x="90" y="45" font-size="11.5" fill="${muted}"><tspan font-weight="700" fill="${t.text}">Weekly #${rank}</tspan> · ${period}</text>
    ${mark(90, 54, 14)}
    <text x="109" y="65" font-size="12" font-weight="600" fill="${muted}">claudeai.directory</text>
  </g>
</svg>`;
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = new URL(request.url);
  const theme: Theme = url.searchParams.get("theme") === "dark" ? "dark" : "light";
  const style = url.searchParams.get("style");

  let svg: string;
  if (style === "weekly") {
    // Never accept an award, a launch date, or an SVG label from the query string.
    const unavailable = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
    if (!slug || slug === "." || slug === ".." || /[\\/]/.test(slug)) return unavailable(404);
    let project: ShowcaseProject | null;
    try {
      project = await fetchApi<ShowcaseProject>(`/showcase/${encodeURIComponent(slug)}`, { revalidate: 0, throwOnError: true });
    } catch {
      return unavailable(503);
    }
    if (!project?.launch_week || project.id !== slug) return unavailable(404);
    const rank = weeklyAwardRank(project);
    if (!rank) return unavailable(404);
    svg = weeklySvg(theme, rank, project.launch_week);
  } else if (style === "minimal") {
    svg = minimalSvg(theme);
  } else if (style === "upvotes") {
    // Unknown or unreachable launch: still render a valid badge (with 0), never a broken image.
    const project = await fetchApi<ShowcaseProject>(`/showcase/${encodeURIComponent(slug)}`, { revalidate: 300 });
    svg = launchedSvg(theme, Math.max(0, Number(project?.upvotes ?? 0)));
  } else {
    svg = launchedSvg(theme, null);
  }

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": style === "weekly" ? "public, max-age=60" : "public, max-age=300, s-maxage=300, stale-while-revalidate=86400",
      ...(style === "weekly" && url.searchParams.get("download") === "1"
        ? { "Content-Disposition": 'attachment; filename="built-with-claude-weekly.svg"' } : {}),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}

