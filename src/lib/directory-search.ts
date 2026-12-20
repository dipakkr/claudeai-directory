import { topics } from "@/data/claude-for/topics";

export type DirectoryHit = {
  title: string;
  href: string;
  kind: "Skill" | "Web template" | "Artifact" | "Web design system" | "App design" | "MCP server" | "Agent" | "Collection" | "Guide";
};

export type SearchEntry = DirectoryHit & { keywords?: string };

export const guideEntries = topics.map(({ title, slug, description, keywords }): SearchEntry => ({
  title, href: `/claude-for-${slug}`, kind: "Guide", keywords: [description, ...keywords].join(" "),
}));

function normalize(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Search titles first, then use the catalog's own formats and descriptions to
// resolve more specific searches such as "investor slides" or "github mcp".
export function searchDirectory(entries: SearchEntry[], query: string): DirectoryHit[] {
  const phrase = normalize(query);
  if (phrase.length < 2) return [];
  const terms = phrase.split(" ");
  const seen = new Set<string>();
  const matches = [];
  for (const { title, href, kind, keywords } of entries) {
    if (!title || seen.has(href)) continue;
    seen.add(href);
    const name = normalize(title);
    const details = normalize(`${kind} ${keywords ?? ""}`);
    const words = ` ${name} ${details} `;
    // Only the last word is still being typed. "App design" should find
    // apps, not every site whose name starts with "app" (such as Apple).
    if (!terms.every((term, i) => i === terms.length - 1
      ? words.includes(` ${term}`) : words.includes(` ${term} `) || words.includes(` ${term}s `))) continue;
    const score = name === phrase ? 100 : name.startsWith(phrase) ? 80 : name.includes(phrase) ? 60
      : details.includes(phrase) ? 50 : 40 * terms.filter(term => name.includes(term)).length / terms.length;
    matches.push({ score, hit: { title, href, kind } });
  }
  return matches.sort((a, b) => b.score - a.score).slice(0, 8).map(({ hit }) => hit);
}
