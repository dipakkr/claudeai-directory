import "server-only";

import { Suspense, type ReactNode } from "react";
import { artifactFormats } from "@/app/explore/artifacts";
import { allArtifactExamples as examples, hasSource } from "@/app/explore/reviewed-artifacts";
import { communityArtifacts } from "@/app/explore/community-artifacts";
import { templateCards } from "@/data/web-templates";
import { appListings, listings } from "@/data/website-designs";
import DirectoryNavigation, { type SkillNavigation } from "./DirectoryNavigation";
import styles from "./directory-shell.module.css";
import DirectoryFrame from "./DirectoryFrame";
import { skillNavigation } from "@/data/studio/catalog-page";
import packs from "@/data/studio/packs.json";

// Layout selection is independent of the local read-only API and test sessions.
// The legacy shell remains available for rollback without switching auth modes.
export const directoryLayoutEnabled = process.env.CAD_DIRECTORY_LAYOUT !== "legacy";

// Keep the catalog, prompts and media manifests on the server. The shared
// navigation only needs the labels and counts for each collection.
const formats = artifactFormats.map(({ id, label }) => {
  const items = examples.filter((item) => item.format === id);
  return { id, label, count: items.length, editable: items.filter(hasSource).length };
});
const designCounts = { templates: templateCards.length, websites: listings.length, apps: appListings.length };

async function CatalogNavigation({ skills, persistent }: { skills?: SkillNavigation; persistent?: boolean }) {
  const community = await communityArtifacts();
  const totals = community.length ? formats.map((format) => ({
    ...format,
    count: format.count + community.filter((item) => item.format === format.id).length,
  })) : formats;
  return <DirectoryNavigation skills={skills} persistent={persistent} formats={totals} designCounts={designCounts} />;
}

function Navigation({ skills, persistent }: { skills?: SkillNavigation; persistent?: boolean }) {
  return <Suspense fallback={<div className={styles.topbar} />}>
    <Suspense fallback={<DirectoryNavigation skills={skills} persistent={persistent} formats={formats} designCounts={designCounts} />}>
      <CatalogNavigation skills={skills} persistent={persistent} />
    </Suspense>
  </Suspense>;
}

/** Shared frame for public directory pages. The static navigation is available
 * while its community counts stream, then it is preserved between routes. */
export function PersistentDirectoryLayout({ children }: { children: ReactNode }) {
  return <DirectoryFrame standaloneSkillSlugs={packs.map(pack => pack.slug)}
    navigation={<Navigation skills={skillNavigation} persistent />}>{children}</DirectoryFrame>;
}

export default function DirectoryShell({ children, skills }: { children: ReactNode; skills?: SkillNavigation }) {
  // The root owns the directory frame, including route loading boundaries.
  if (directoryLayoutEnabled) return children;
  return <DirectoryFrame navigation={<Navigation skills={skills} />}>{children}</DirectoryFrame>;
}
