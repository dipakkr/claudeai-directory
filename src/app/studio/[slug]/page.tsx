import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Box, Check, CheckCheck, ChevronRight, Download, FileImage, FileText, Film, Layers3, Monitor, PackageOpen, Sparkles } from "lucide-react";
import MediaPreviewLink from "../MediaPreviewLink";
import { evaluatedSkills, mediaAsset, relatedSkills, type CatalogOutput } from "@/data/studio/catalog";
import { formatLabels, outputFormat } from "@/data/studio/catalog-query";
import downloads from "@/data/studio/downloads.json";
import plannedPrices from "@/data/studio/planned-skill-prices.json";
import { directoryLayoutEnabled as directory } from "@/components/directory/DirectoryShell";
import heroStyles from "@/components/directory/directory-hero.module.css";
import CopySkillText from "./CopySkillText";
import OutputGallery from "./OutputGallery";
import ModelGallery from "./ModelGallery";
import SlideViewer from "./SlideViewer";
import SkillDownloadActions from "../SkillDownloadActions";
import SkillSummary from "../SkillSummary";
import SkillRuntimeCard from "../SkillRuntimeCard";
import Engagement from "../Engagement";
import StudioBreadcrumb from "../StudioBreadcrumb";
import styles from "../detail.module.css";
import catalog from "../studio.module.css";
import { JsonLd, BreadcrumbSchema } from "@/components/seo/JsonLd";
import { mediaImage } from "@/data/studio/media-types";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.claudeai.directory";
const plannedSkillPrices: Readonly<Record<string, number | undefined>> = plannedPrices;

export function generateStaticParams() { return evaluatedSkills.map(skill => ({ slug: skill.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const skill = evaluatedSkills.find(item => item.slug === slug);
  if (!skill) return {};
  const title = `${skill.name} skill | Claude Directory`;
  return {
    title: { absolute: title }, description: skill.description, alternates: { canonical: `/skills/${slug}` },
    ...shareMetadata(`/skills/${slug}`, title, skill.description),
  };
}

export default async function EvaluatedSkillPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ example?: string; checkout?: string }> }) {
  const { slug } = await params;
  const { example, checkout } = await searchParams;
  const skill = evaluatedSkills.find(item => item.slug === slug);
  if (!skill) notFound();
  const archive = downloads.find(item => item.slug === slug);
  const related = relatedSkills(skill.slug);
  const isModel = skill.type === "3D Models";
  const isDeck = skill.type === "Slides";
  const interactiveExamples = isDeck ? [] : skill.documents.filter(file => file.format === "html");
  const otherDocuments = skill.documents.filter(file => !interactiveExamples.includes(file));
  const exampleCount = isModel ? skill.modelExamples.length : isDeck ? skill.slideDecks.length : skill.examples.length;

  // Only ship the selected skill's media to the client, including all deck slides.
  const mediaIds = new Set([
    ...skill.assets, skill.motion,
    ...skill.examples.map(item => item.motionId),
    ...skill.slideDecks.flatMap(deck => [deck.assetId, ...deck.slides]),
    ...skill.modelExamples.map(item => item.assetId),
  ]);
  const media = Object.fromEntries([...mediaIds].flatMap(id => id ? [[id, mediaAsset(id)]] : []));
  const { dependencies, costs } = skill;
  const runtime = { slug, type: skill.type, package: skill.package, dependencies, costs };
  const output = outputFormat({ output: skill.type as CatalogOutput["output"], skillSlug: skill.slug, tags: skill.tags });
  const category = directory ? output : skill.type;
  const formats = { Images: "Image", Video: "Video", Websites: "Website", "Web apps": "Web app", Slides: "Presentation", "3D Models": "3D model" };

  const url = new URL(`/skills/${slug}`, site).href;
  return <main className={styles.page}>
    <BreadcrumbSchema items={[{name: "Skills", url: new URL("/skills", site).href}, {name: skill.name, url}]} />
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "CreativeWork", name: skill.name, url,
      description: skill.description, keywords: skill.tags, genre: formatLabels[output],
      image: skill.assets.slice(0, 4).map(id => new URL(mediaImage(mediaAsset(id)).url, site).href),
    }} />
    <div className={directory ? styles.detailBar : undefined}>
      <StudioBreadcrumb items={[{ label: directory ? formatLabels[output] : skill.type, href: `/skills?output=${encodeURIComponent(category)}` }, { label: skill.name }]} />
      {directory && <CopySkillText />}
    </div>
    <div className={styles.productGrid}>
      <SkillSummary>
        <div className={styles.summaryIntro}>
          {directory && <span className={heroStyles.kicker}>{formats[output]} skill</span>}
          {skill.tags.includes("HyperFrames") && <Link href="/plugins/hyperframes#first-workflow"
            className="ml-3 inline-flex items-center gap-1 align-middle text-sm font-medium text-primary hover:underline">
            HyperFrames plugin <ArrowUpRight size={14} aria-hidden />
          </Link>}
          <h1>{skill.name}</h1>
          <p className={styles.subtitle}>{skill.description}</p>
          <div className={styles.summaryEngagement}><Engagement slug={skill.slug} /></div>
        </div>
        <div className={styles.summaryOffer} id="download" style={{ scrollMarginTop: 100 }}>
          {archive ? <SkillDownloadActions runtime={directory ? runtime : undefined} directory={directory} slug={skill.slug} name={skill.name}
            plannedAmount={plannedSkillPrices[skill.slug]} archive={{ bytes: archive.bytes, sha256: archive.sha256 }}
            exampleCount={exampleCount} checkoutCancelled={checkout === "cancelled"} /> : <div className={styles.downloadPanel}>
            <strong>Preview available</strong>
            <p className={styles.packageContents}>You can view the examples below. The reusable skill is unavailable for purchase or download.</p>
            <a className={styles.includedLink} href="#outputs">{isDeck ? "View slides" : skill.type === "Video" ? "Watch preview" : "View examples"} <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>}
          {directory && !archive && <SkillRuntimeCard skill={runtime} compact previewOnly />}
          <div className={styles.audience}><span>Made for</span><div>{skill.audience.map(label => <span key={label}><span className={styles.audienceLabel}>{label}</span></span>)}</div></div>
        </div>
      </SkillSummary>

      <section className={styles.preview} id="outputs" aria-label="Generated outputs">
        {isModel ? <ModelGallery media={media} key={example ?? skill.slug} examples={skill.modelExamples} requests={skill.examples} initial={example} /> : isDeck ? <SlideViewer media={media} key={example ?? skill.slug} decks={skill.slideDecks} initial={example} documents={skill.documents} /> : <OutputGallery media={media} specs={directory ? skill.resolution : undefined} shareCrops={skill.tags.includes("OG images")} directory={directory} key={example ?? skill.slug} ids={skill.assets} motionId={skill.motion} initial={example} examples={skill.examples} />}
        {(!directory || isDeck || isModel) && <div className={styles.previewFacts}><span><Monitor size={14} aria-hidden="true" />{skill.resolution}</span></div>}
      </section>

      <div className={styles.detailContent}>
        {interactiveExamples.length > 0 && <section className={styles.interactiveExamples} aria-labelledby="interactive-title">
          <h2 id="interactive-title">{interactiveExamples.length === 1 ? "Interactive example" : "Interactive examples"}</h2>
          <ul>{interactiveExamples.map(({ href, label }) => <li key={href}>
            <div className={styles.exampleName}>
              <Monitor size={18} aria-hidden="true" />
              <strong>{label}</strong>
            </div>
            <div className={styles.exampleActions}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${label} in a new tab`}>
                Open <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a href={href} download type="text/html" aria-label={`Download ${label} as HTML`}>
                Download HTML <Download size={15} aria-hidden="true" />
              </a>
            </div>
          </li>)}</ul>
          {interactiveExamples.length === 1 && <small>Self-contained HTML</small>}
        </section>}
        {directory && <section className={styles.contentSection} aria-labelledby="output-summary">
          <h2 id="output-summary">What you can make with {skill.name}</h2>
          <p className={styles.story}>{skill.story}</p>
          <p className={styles.story}><strong>Output</strong> · {skill.output}</p>
          {skill.examples.length > 1 && !isModel && !isDeck && <ul className="mt-4 grid gap-3 text-sm leading-relaxed">
            {skill.examples.slice(0, 3).map(example => <li key={example.assetId}>
              <a className="font-medium underline underline-offset-4" href={`/skills/${slug}?example=${encodeURIComponent(example.assetId)}#outputs`}>{example.title}</a>
              {example.brief && <span className="text-muted-foreground"> · {example.brief}</span>}
            </li>)}
          </ul>}
        </section>}
        {!isDeck && otherDocuments.length > 0 && <section className={styles.documentExamples} aria-labelledby="document-examples-title">
          <h2 id="document-examples-title">Download the examples</h2>
          <div className={styles.documentLinks}>{otherDocuments.map(document => <a key={document.href} href={document.href} download type={document.format === "html" ? "text/html" : document.format === "pptx" ? "application/vnd.openxmlformats-officedocument.presentationml.presentation" : "application/pdf"}>
            <FileText size={20} aria-hidden="true" />
            <span><strong>{document.label || "Download example"}</strong><small>{document.pages} {document.format === "html" || document.format === "pptx" ? "slides" : document.pages === 1 ? "page" : "pages"} · {document.format === "html" ? "Editable HTML" : document.format === "pptx" ? "PowerPoint" : "PDF"}</small></span>
            <Download size={17} aria-hidden="true" />
          </a>)}</div>
        </section>}
        {!directory && <SkillRuntimeCard skill={runtime} />}
        <nav className={styles.sectionNav} aria-label="Skill details"><a href="#included">What you get</a><a href="#workflow">How it works</a><a href="#testing">Testing</a><a href="#faq">FAQ</a></nav>

        <section className={styles.contentSection} id="included" aria-labelledby="included-title">
          {!directory && <div className={styles.sectionEyebrow}><PackageOpen size={15} aria-hidden="true" />{archive ? "Inside the download" : "About this skill"}</div>}
          <h2 id="included-title">{directory ? archive ? "What’s included" : "About this skill" : "A skill you can make your own."}</h2>
          {!directory && <p className={styles.story}>{skill.story}</p>}
          <div className={styles.deliverables}>{skill.deliverables.map((item, index) => <div key={item}><span className={styles.deliverableIcon}>{index === 0 ? <FileText size={18} aria-hidden="true" /> : index === 1 ? <Layers3 size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}</span><p>{item}</p></div>)}</div>
        </section>

        <section className={styles.fitSection} aria-label="Who this skill is for">
          <div><h3>A good fit for</h3><ul>{skill.goodFor.map(item => <li key={item}><Check size={14} aria-hidden="true" /><span>{item}</span></li>)}</ul></div>
          <div><h3>Know before you start</h3><ul>{skill.boundaries.map(item => <li key={item}><span className={styles.listDot} /><span>{item}</span></li>)}</ul></div>
        </section>

        <section className={styles.contentSection} id="workflow" aria-labelledby="workflow-title">
          {!directory && <div className={styles.sectionEyebrow}><Sparkles size={15} aria-hidden="true" />From brief to output</div>}
          <h2 id="workflow-title">{directory ? `How to use ${skill.name}` : "Bring the idea. Follow the skill."}</h2>
          {skill.usage && <p className={styles.story}>{skill.usage}</p>}
          <ol className={styles.steps}>{skill.steps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}</ol>
          <div className={styles.prompt} id="prompt"><div>{directory ? <><span>Example request</span><CopySkillText request={skill.prompt}/></> : <><span>You say</span><span>Example request</span></>}</div><p>{skill.prompt}</p><a href="#outputs">See the outputs <ArrowUpRight size={13} aria-hidden="true" /></a></div>
        </section>

        <section className={styles.testing} id="testing" aria-labelledby="testing-title">
          <div className={styles.testingHeading}><CheckCheck size={20} aria-hidden="true" /><div><h2 id="testing-title">What we tested</h2>{!directory && <p>Here is what was tested for this skill.</p>}</div></div>
          <ul>{skill.checks.map(check => <li key={check}><Check size={14} aria-hidden="true" /><span>{check}</span></li>)}</ul>
          <details><summary>Testing scope and limitations <ChevronRight size={15} aria-hidden="true" /></summary><p>{skill.limits}</p></details>
        </section>

        <section className={styles.faq} id="faq" aria-labelledby="faq-title"><h2 id="faq-title">Frequently asked questions</h2>{skill.faq.map(item => <details key={item.question}><summary>{item.question}<ChevronRight size={16} aria-hidden="true" /></summary><p>{item.answer}</p></details>)}</section>
        {skill.tags.length > 0 && <div className={styles.topicLinks}><span>Explore related topics</span>{skill.tags.map(tag => <Link key={tag} href={`/skills?tag=${encodeURIComponent(tag)}`}>{tag}</Link>)}</div>}
      </div>
    </div>

    <section className={styles.related} aria-labelledby="related-title"><div><h2 id="related-title">Related skills</h2><Link href="/skills">View all skills <ArrowUpRight size={14} aria-hidden="true" /></Link></div><div className={catalog.outputGrid}>{related.map(item => <article className={catalog.outputCard} key={item.slug}><MediaPreviewLink className={catalog.outputImage} href={`/skills/${item.slug}`} name={item.name} asset={mediaAsset(item.assets[0])} motion={item.motion ? mediaAsset(item.motion) : undefined}><span className={catalog.outputType} title={item.type} aria-label={item.type}>{item.type === "Video" ? <Film size={14}/> : item.type === "Slides" ? <Layers3 size={14}/> : item.type === "Web" ? <Monitor size={14}/> : item.type === "3D Models" ? <Box size={14}/> : <FileImage size={14}/>}</span></MediaPreviewLink><div className={catalog.cardTitle}><Link href={`/skills/${item.slug}`} title={item.name}>{item.name}</Link></div></article>)}</div></section>
    <footer className={styles.bottom}><Link href="/skills"><ArrowLeft size={14} aria-hidden="true" />Back to all skills</Link><span>{skill.output}</span></footer>
  </main>;
}
