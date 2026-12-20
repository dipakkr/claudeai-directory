// Public Claude Explore cards transcribed from the supplied screenshots and
// matching share links. The source IDs are case-sensitive. No runtime scraping.
export const sheets = {
  creative: [2036, 1174],
  personal: [2036, 628],
  team: [2036, 634],
  "team-more": [1960, 984],
} as const;

type PublicArtifact = {
  id: string;
  title: string;
  creator: string;
  sheet: keyof typeof sheets;
  viewBox: string;
};

export const selections: {
  id: string;
  title: string;
  description: string;
  items: PublicArtifact[];
}[] = [
  {
    id: "creative",
    title: "Creative tools",
    description: "Experiment with texture, edit a photo or design a typeface.",
    items: [
      { id: "7d2vF74H3Hu16kgBFdMyhG", title: "Noise Lab", creator: "Tammy Taabassum", sheet: "creative", viewBox: "51 180 1265 842" },
      { id: "MkVZoHjemZLwgbxxFWZHzQ", title: "Vignette - Professional photo editor", creator: "Robert Bye", sheet: "creative", viewBox: "1358 180 611 343" },
      { id: "K4jktGhp2cuAzxqx9dBBnR", title: "Letterhand", creator: "Tammy Taabassum", sheet: "creative", viewBox: "1358 678 611 345" },
    ],
  },
  {
    id: "personal",
    title: "Personal tools",
    description: "Plan a garden, make a leather pattern or map a bike ride.",
    items: [
      { id: "9KALhm328samky5h1d7ux7", title: "Garden Planner", creator: "Josefina", sheet: "personal", viewBox: "50 155 613 345" },
      { id: "FcPsqV5zVxDwn2P3Ce1tt9", title: "Leather Pattern Bench", creator: "Anna Yan", sheet: "personal", viewBox: "703 155 614 345" },
      { id: "QTNptEkt2RJK7qngF45bcp", title: "Fogline - Bay Area Cycle Planner", creator: "Martin Amps", sheet: "personal", viewBox: "1358 155 611 345" },
    ],
  },
  {
    id: "team",
    title: "Team tools",
    description: "Share updates, welcome new teammates and celebrate wins.",
    items: [
      { id: "JPS63oh1RFZrzMaZc2eCGz", title: "Team Zine", creator: "Sean Strong", sheet: "team", viewBox: "50 150 613 345" },
      { id: "2Wfex1FG7KvE2h7JCjE2Jj", title: "Team Standup", creator: "Sean Strong", sheet: "team", viewBox: "703 150 614 345" },
      { id: "FcCuRn2WfASyx1AkWKwETr", title: "Kudos Garden", creator: "Kevin Ngo", sheet: "team", viewBox: "1358 150 611 345" },
      { id: "NKi2K8pC3KiP8tYFwA97H1", title: "Holiday Party Invite & RSVP", creator: "Sean Strong", sheet: "team-more", viewBox: "22 25 613 345" },
      { id: "SNCnu92Jujz7ihZxxXqBiR", title: "Hackathon HQ", creator: "Nate", sheet: "team-more", viewBox: "675 25 614 345" },
      { id: "VZyME3LvtK7AGzHAQ4DW8Y", title: "Icebreaker Gumball Machine", creator: "hareem", sheet: "team-more", viewBox: "1329 25 613 345" },
      { id: "RqiyFGf1noNDMCHWHtVk72", title: "Office Designer & Seating Planner", creator: "Felix Rieseberg", sheet: "team-more", viewBox: "22 524 613 345" },
      { id: "A4FarqA7u6ibQ9N5vnaHuh", title: "New hire guide", creator: "Tammy Taabassum", sheet: "team-more", viewBox: "675 524 614 345" },
      { id: "BRAHnSCoAC2sS2oPL8JzrB", title: "Win Jar", creator: "hareem", sheet: "team-more", viewBox: "1329 524 613 345" },
    ],
  },
];

// Accept only public Claude paths and ordinary UTM labels. Other parameters
// (including encoded credentials), userinfo and fragments must not be dropped
// to turn an invalid or private link into a known card.
export function publicClaudeArtifactUrl(value: string) {
  const raw = value.trim();
  if (raw.length > 2048 || /[\s\\#]/.test(raw)) return;
  const match = /^https:\/\/claude\.ai\.?(?::443)?(\/(?:artifact|public\/artifacts)\/[\w-]+)\/?(?:\?(.+))?$/.exec(
    raw.replace(/^https:\/\/claude\.ai/i, "https://claude.ai"),
  );
  if (!match) return;
  if (match[2]) {
    const fields = new URLSearchParams(match[2]);
    if (!fields.size) return;
    for (const [key, label] of fields) {
      if (!/^utm_(source|medium|campaign|term|content|id)$/i.test(key) || !/^[\w .~+-]*$/.test(label)) return;
    }
  }
  return `https://claude.ai${match[1]}`;
}

// This is a case-sensitive lookup in our curated records. It makes no requests.
type ArtifactMetadata = { title: string; creator: string; description?: string; category?: string };

export function findPublicArtifact(value: string): ArtifactMetadata | undefined {
  const match = /^https:\/\/claude\.ai\/artifact\/([\w-]+)$/.exec(publicClaudeArtifactUrl(value) ?? "");
  if (!match) return;
  // Verified from the public card supplied by the editor. No preview image
  // or category was supplied for this example.
  if (match[1] === "EK419Htg3LQpG5iAgeusoR") {
    return {
      title: "San Francisco Cable Cars in 3D",
      creator: "@chris (Anthropic)",
      description: "A 3D guided tour of how San Francisco's cable cars grip a moving cable under the street, and how they survived from 1873 to today.",
    };
  }
  for (const category of selections) {
    const item = category.items.find(({ id }) => id === match[1]);
    if (item) return { title: item.title, creator: item.creator, category: category.title };
  }
}
