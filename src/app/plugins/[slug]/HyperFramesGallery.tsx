"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";

import MarketplaceSkillCard from "@/app/studio/MarketplaceSkillCard";
import type { CatalogCard } from "@/app/studio/useInfiniteCatalog";
import { skillPriceLabel, usePublicPrices } from "@/app/studio/useSkillPrices";
import styles from "@/app/studio/catalog-preview.module.css";

export type VideoSkill = {
  card: CatalogCard;
  slug: string;
  examples: { id: string; href: string; title: string; src: string; poster: string; seconds: number }[];
};

function PlayExamples({ skill }: { skill: VideoSkill }) {
  const [index, setIndex] = useState(0);
  const clip = skill.examples[index];
  const count = skill.examples.length;
  const move = (step: number) => setIndex(current => (current + count + step) % count);
  const control = "grid size-10 shrink-0 place-items-center rounded-full border border-white/20 text-white hover:bg-white/15";

  return (
    <Dialog.Root onOpenChange={open => { if (!open) setIndex(0); }}>
      <Dialog.Trigger aria-label={"Play examples for " + skill.card.name}
        className="inline-flex min-h-9 items-center gap-1.5 text-muted-foreground hover:text-primary">
        <Play size={13} fill="currentColor" aria-hidden /> Play {skill.examples[0].seconds}s
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-[101] max-h-[94dvh] w-[min(94vw,920px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl border border-white/15 bg-[#141412] text-white">
          <header className="flex items-center justify-between gap-3 px-4 py-3">
            <Dialog.Title className="font-medium">{skill.card.name}</Dialog.Title>
            <Dialog.Close className={control} aria-label="Close video"><X size={18} /></Dialog.Close>
          </header>
          <video key={clip.id} className="aspect-video w-full bg-black" controls autoPlay playsInline
            aria-label={clip.title} src={clip.src} poster={clip.poster} />
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-2">
              {count > 1 && <>
                <button className={control} type="button" aria-label="Previous example" onClick={() => move(-1)}><ChevronLeft size={17} /></button>
                <button className={control} type="button" aria-label="Next example" onClick={() => move(1)}><ChevronRight size={17} /></button>
              </>}
              <span aria-live="polite" className="ml-1 text-sm text-white/85">{clip.title}</span>
            </div>
            <Link href={clip.href} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-white/90">
              View skill <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function HyperFramesGallery({ videos }: { videos: VideoSkill[] }) {
  const prices = usePublicPrices();
  return <section className={styles.shell} aria-labelledby="video-skills-title">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <h3 id="video-skills-title" className="text-lg font-semibold tracking-tight">HyperFrames video skills</h3>
      <Link href="/skills?tag=HyperFrames" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        Browse in Skills <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
    <ul className="grid grid-cols-1 gap-x-5 gap-y-6 @[510px]:grid-cols-2">
      {videos.map((skill, index) => {
        const product = prices?.products.find(item => item.slug === skill.slug);
        return <li key={skill.slug} className="min-w-0">
          <MarketplaceSkillCard item={skill.card} priority={index < 2}
            price={product ? skillPriceLabel(skill.slug, prices) : undefined} />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-[13px]">
            <PlayExamples skill={skill} />
            <Link href={`/skills/${skill.slug}#download`} prefetch={false} aria-label={"Get skill · " + skill.card.name}
              className="inline-flex min-h-9 items-center gap-1 font-medium hover:text-primary">
              Get skill <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>
        </li>;
      })}
    </ul>
  </section>;
}
