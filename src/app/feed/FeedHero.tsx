import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { artifactExamples } from "@/app/explore/artifacts";
import DirectoryHero, { type HeroSlide } from "@/components/directory/DirectoryHero";
import heroStyles from "@/components/directory/directory-hero.module.css";
import { plainText } from "@/lib/seo";
import type { Thread } from "@/types";
import styles from "./feed-preview.module.css";

// Local examples for builders sharing their work, including when the feed is empty.
const examples: HeroSlide[] = [
  { slug: "bold-cutout-og-03", title: "Make a share image for your project" },
  { slug: "workflow-crew-launch-02", title: "Show your workflow in a short video" },
].flatMap(({ slug, title }) => {
  const example = artifactExamples.find((item) => item.slug === slug);
  return example?.image ? [{ title, image: example.image, href: `/explore/${slug}` }] : [];
});

function ConversationArt() {
  return (
    <svg viewBox="0 0 190 250" className={styles.conversation} fill="none" aria-hidden="true">
      <g stroke="#251c31" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <g transform="rotate(11 111 85)">
          <path d="M103 34h20a44 44 0 0 1 33 73l6 26-27-14a51 51 0 0 1-12 2h-20a44 44 0 0 1 0-87Z" fill="#a99cf7" />
          <path d="M87 71q5-12 11 0m29 0q5-12 11 0m-39 11q13 21 27 0" />
          <path d="M79 80h9m47 0h9" stroke="#ffcdb4" strokeWidth="5" />
        </g>
        <g transform="rotate(-9 80 158)">
          <path d="M57 104h43a37 37 0 0 1 37 37v17a37 37 0 0 1-37 37H75l-39 24 7-27a37 37 0 0 1-23-34v-17a37 37 0 0 1 37-37Z" fill="#ff895b" />
          <path d="M62 134v8m36-8v8" strokeWidth="5" />
          <path d="M63 154h34q-17 34-34 0Z" fill="#fff8e6" />
          <path d="M45 149h10m51 0h10" stroke="#ffc599" strokeWidth="6" />
        </g>
        <path d="m24 52 5 15 15 5-15 5-5 15-5-15-15-5 15-5Zm129 118 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#ffcf48" strokeWidth="1.8" />
        <path d="m47 40-7-10m17 6 1-13m-22 27-12-5m76 159 4 10m6-14 9 7" />
      </g>
    </svg>
  );
}

function conversation(posts: Thread[]): HeroSlide | undefined {
  for (const post of posts) {
    if (!post.author || !post.id || post.launch_id || post.tags?.includes("launch") || post.link_url) continue;
    const excerpt = plainText(post.title || post.body).split(/(?<=[.!?])\s/, 1)[0];
    if (excerpt.length < 20 || excerpt.length > 100 || /https?:|www\.|@|[`*#]/i.test(excerpt)) continue;
    return {
      title: `Read the post by ${post.author}`,
      href: `/feed/${encodeURIComponent(post.id)}`,
      visual: (
        <blockquote className={styles.quote}>
          <ConversationArt />
          <p dir="auto">{excerpt}</p>
          <footer dir="auto">{post.author}</footer>
        </blockquote>
      ),
    };
  }
}

export default function FeedHero({ posts }: { posts: Thread[] }) {
  const discussion = conversation(posts);
  return <DirectoryHero
    section="feed"
    label="Community feed"
    title={<>Learn from other<br /><span>Claude builders.</span></>}
    description="Share what you built, get feedback on a prompt, or help someone troubleshoot a workflow."
    actions={<>
      <Link href="#compose" className={heroStyles.primary}>Write a post <ArrowRight size={15} aria-hidden /></Link>
      <Link href="/members" className={heroStyles.secondary}><Users size={15} aria-hidden /> Meet builders</Link>
    </>}
    slides={discussion ? [discussion, ...examples] : examples}
  />;
}
