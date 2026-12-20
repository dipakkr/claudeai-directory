import { hiddenSkillSlugs } from "@/data/catalog-visibility";
import { fetchApi } from "@/lib/api-server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resourceGuides } from "@/data/resource-guides";
import { loadSkill, loadSkills } from "@/lib/server/skills";
import { loadRegistryIndex } from "@/lib/server/registry";
import { resolvePluginInstall } from "@/lib/install";
import { skillSource } from "@/lib/resource-source";
import { resourceTitle, shareMetadata, shareImage } from "@/lib/seo";
import SkillDetailClient from "./SkillDetailClient";
import PartPage, { partMetadata } from "@/components/directory/PartPage";
import { loadPluginPart } from "@/lib/server/plugin-parts";
import { SoftwareApplicationSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";
import { skillNavigation } from "@/data/studio/catalog-page";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";

import EvaluatedSkillPage, { generateMetadata as evaluatedMetadata } from "../../studio/[slug]/page";
import SkillsShell from "../../studio/layout";
import detailStyles from "../../studio/detail.module.css";
import studioStyles from "../../studio/studio.module.css";
import { evaluatedSkills } from "@/data/studio/catalog";
import { findSkillPack, skillPacks } from "@/data/studio/packs";
import SkillPackPage from "@/components/skills/SkillPackPage";
import Header from "@/components/layout/Header";

const evaluatedSlugs = new Set(evaluatedSkills.map(skill => skill.slug));
const SITE_URL = "https://www.claudeai.directory";

export const revalidate = 300;

// Published skills ship as ready-to-serve HTML. New slugs can still render on
// demand, and ISR refreshes existing pages without blocking a reader.
export async function generateStaticParams() {
  const skills = await loadSkills();
  return [...new Set([...skills.map(skill => skill.id), ...evaluatedSlugs, ...skillPacks.map(pack => pack.slug)])].filter(id => !hiddenSkillSlugs.has(id)).map(id => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (hiddenSkillSlugs.has(id)) return {};
  const pack = findSkillPack(id);
  if (pack) return { title: { absolute: `${pack.name} | Claude Directory` }, description: pack.description, alternates: { canonical: `/skills/${id}` }, ...shareMetadata(`/skills/${id}`, pack.name, pack.description) };
  if (evaluatedSlugs.has(id)) return evaluatedMetadata({ params: Promise.resolve({ slug: id }) });
  const skill = await loadSkill(id);

  if (!skill) {
    // Skills that ship inside a plugin live at the same short URL.
    const fromPlugin = await loadPluginPart("skills", id);
    return fromPlugin ? partMetadata(fromPlugin.part, fromPlugin.plugin, "skills") : { title: "Skill Not Found" };
  }

  const guide = resourceGuides[`skill/${id}`];
  const title = guide?.title || resourceTitle(skill.title || skill.name, skill.description);
  const description =
    guide?.metaDescription || skill.description?.slice(0, 160) || `${skill.title || skill.name} skill for Claude`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `${SITE_URL}/skills/${id}` },
    openGraph: {
      images: [shareImage(`/skills/${encodeURIComponent(id)}`, title)],
      title,
      description,
      url: `${SITE_URL}/skills/${id}`,
      type: "website",
    },
    twitter: {
      images: [shareImage(`/skills/${encodeURIComponent(id)}`, title).url],
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SkillDetailPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ example?: string; checkout?: string }>;
}) {
  const { id } = await params;
  if (hiddenSkillSlugs.has(id)) notFound();
  if (findSkillPack(id)) return <><Header /><SkillPackPage slug={id} checkoutCancelled={(await searchParams).checkout === "cancelled"} /></>;
  if (evaluatedSlugs.has(id)) {
    const detail = <EvaluatedSkillPage params={Promise.resolve({ slug: id })} searchParams={searchParams} />;
    return directoryLayoutEnabled ? (
      <DirectoryShell skills={skillNavigation}>
        <div className={`${studioStyles.studio} ${detailStyles.builderDetail}`}>{detail}</div>
      </DirectoryShell>
    ) : <SkillsShell>{detail}</SkillsShell>;
  }
  const skill = await loadSkill(id);
  if (!skill) {
    const fromPlugin = await loadPluginPart("skills", id);
    if (!fromPlugin) notFound();
    const page = <PartPage part={fromPlugin.part} plugin={fromPlugin.plugin} kind="skills" builderPreview={directoryLayoutEnabled} />;
    return directoryLayoutEnabled ? <DirectoryShell skills={skillNavigation}>{page}</DirectoryShell> : page;
  }
  const [registry, plugin] = await Promise.all([loadRegistryIndex(3000), fetchApi<{ id: string }>(`/plugins/${id}`)]);
  const source = skill ? skillSource(skill) : null;
  const resolution = resolvePluginInstall({
    install: skill.install,
    match: source ? registry.get(source.repo, source.path) : null,
    sourceUrl: source?.url ?? skill?.github_url,
  });

  return (
    <>
      {skill && (
        <>
          <SoftwareApplicationSchema
            name={resourceGuides[`skill/${id}`]?.name || skill.title || skill.name}
            description={resourceGuides[`skill/${id}`]?.summary || skill.description}
            url={`${SITE_URL}/skills/${id}`}
            category="DeveloperApplication"
          />
          <BreadcrumbSchema
            items={[
              { name: "Home", url: SITE_URL },
              { name: "Skills", url: `${SITE_URL}/skills` },
              { name: skill.title || skill.name, url: `${SITE_URL}/skills/${id}` },
            ]}
          />
        </>
      )}
      <SkillDetailClient skill={skill} id={id} resolution={resolution} pluginHref={plugin ? `/plugins/${plugin.id}` : null} />
    </>
  );
}
