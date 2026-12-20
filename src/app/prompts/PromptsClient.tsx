import { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import Link from "next/link";
import ListingPage from "@/components/directory/ListingPage";
import { CollectionPageSchema } from "@/components/seo/JsonLd";
import { promptToItem, rankWithinType } from "@/lib/directory";
import type { Prompt } from "@/types";

export default function PromptsClient({
  initialData,
  initialParams,
}: {
  initialData: Prompt[];
  initialParams: { category?: string; search?: string };
}) {
  return (
    <ListingPage
      type="prompt"
      builderPreview={directoryLayoutEnabled}
      title="Claude prompt library"
      description="Copy-ready prompts for Claude, from code review to cold email."
      items={rankWithinType(initialData.map(promptToItem))}
      searchPlaceholder="Search prompts…"
      initialCategory={initialParams.category}
      initialQuery={initialParams.search}
      schema={
        <CollectionPageSchema
          name="AI Prompts"
          description="Curated, copy-ready prompts for Claude AI across coding, writing, analysis, and more."
          url="https://www.claudeai.directory/prompts"
        />
      }
    >
      <h2>Study a topic with Claude</h2>
      <p>
        Start with <Link href="/prompts/26-explain-like-im-5">Explain Like I’m 5</Link> for a simple explanation.
        Then use the <Link href="/prompts/27-socratic-tutor">Socratic Tutor</Link> to test your reasoning one question at a time.
        Turn your notes into a review sheet with the <Link href="/prompts/28-study-guide-creator">Study Guide Creator</Link>.
      </p>
      <h3>Try this follow-up</h3>
      <blockquote>
        Ask me to explain the difference between correlation and causation using an ice cream shop.
        Wait for my answer. If I miss a hidden variable, give me a hint before you explain it.
      </blockquote>
      <p>
        Replace the topic and example with your own. If you make something useful, you can{" "}
        <Link href="/explore/submit">share the artifact and its prompt</Link>.
      </p>
    </ListingPage>
  );
}
