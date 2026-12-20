import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import type { ShowcaseSubmission } from "@/hooks/use-showcase";
import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";
import UserMarkdown from "@/components/shared/UserMarkdown";
import styles from "./launch-submit.module.css";

export const STEPS = ["The basics", "Media", "Comment & Claude", "Preview"];
export const PREVIEW = STEPS.length - 1;

export function ReviewSteps({ current, onSelect, disabled }: {
  current: number;
  onSelect: (index: number) => void;
  disabled: boolean;
}) {
  return (
    <nav aria-label="Launch review" className={styles.steps}>
      <ol>
        {STEPS.map((label, index) => (
          <li key={label}>
            <button type="button" aria-current={index === current ? "step" : undefined}
              disabled={disabled} onClick={() => onSelect(index)}>
              <span>{index + 1}</span>
              <strong>{label}</strong>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Keep each section mounted so switching stages preserves file previews and uploads.
export function FormSection({ index, current, optional, title, children }: {
  index: number;
  current: number;
  optional?: boolean;
  title?: string;
  children: ReactNode;
}) {
  return (
    <fieldset hidden={current !== index} className="min-w-0 space-y-5">
      <legend className="mb-4 text-xl font-semibold tracking-tight">
        {title ?? STEPS[index]}
        {optional && <span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground">Optional</span>}
      </legend>
      {children}
    </fieldset>
  );
}

export function LaunchPricing() {
  return (
    <section aria-label="Launch pricing" className={styles.pricing}>
      <h3>Verified website badge <strong>Free</strong></h3>
      <p>Add the badge to your site and verify it to join the Wednesday queue. The top three earn a permanent dofollow backlink for free.</p>
      <h3>Launch without a badge <strong>${LAUNCH_LINK_PRICE} one-time</strong></h3>
      <p>No website edits needed. Your premium dofollow link goes live with your listing. Both options follow the same voting rules.</p>
    </section>
  );
}

export function FinalPreview({ draft, onEdit, disabled }: {
  draft: ShowcaseSubmission;
  onEdit: (index: number, field?: string) => void;
  disabled: boolean;
}) {
  function heading(index: number, title = STEPS[index], field?: string) {
    return (
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">{title}</h3>
        <button type="button" aria-label={`Edit ${title}`} disabled={disabled}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm underline-offset-4 hover:underline"
          onClick={() => onEdit(index, field)}>
          <Pencil size={14} aria-hidden /> Edit
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Final preview" className={styles.finalPreview}>
      <section>
        {heading(0)}
        <div className="flex items-start gap-3">
          {draft.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element -- maker-provided upload
            <img src={draft.logo_url} alt="" className="size-12 rounded-lg object-contain" />
          )}
          <div className="min-w-0">
            <h4 className="text-2xl font-semibold tracking-tight">{draft.title}</h4>
            {draft.tagline && <p>{draft.tagline}</p>}
            <p className="text-muted-foreground">{draft.app_url}</p>
          </div>
        </div>
        <p className="text-muted-foreground">{[draft.category, ...(draft.topics ?? []), ...draft.tech_stack].join(" · ")}</p>
        <p className="whitespace-pre-wrap">{draft.description}</p>
        {draft.platforms?.length ? <p>Platforms · {draft.platforms.join(", ")}</p> : null}
        {draft.use_cases?.map((item, index) => <p key={index}>{item}</p>)}
        {Object.entries(draft.overview ?? {}).map(([label, value]) => value && (
          <p key={label}><strong className="capitalize">{label}</strong> · {value}</p>
        ))}
        {draft.feedback_prompt && <p>{draft.feedback_prompt}</p>}
        {Object.values(draft.creator_socials ?? {}).map((url, index) => url && <p key={index}>{url}</p>)}
      </section>
      <section>
        {heading(1)}
        {draft.gallery_images?.length ? (
          <div className="grid grid-cols-2 gap-2">
            {draft.gallery_images.map((url, index) => (
              <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded-lg border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element -- screenshot URLs are supplied by the maker */}
                <img src={url} alt={`Screenshot ${index + 1}`} className="aspect-video w-full object-contain" referrerPolicy="no-referrer" />
              </a>
            ))}
          </div>
        ) : <p className="text-muted-foreground">No screenshots added.</p>}
      </section>
      <section>
        {heading(2, "Your first comment", "maker_comment")}
        <UserMarkdown compact>{draft.maker_comment}</UserMarkdown>
        <p className="text-muted-foreground">{draft.share_to_feed ? "Also shared on the community feed at launch." : "Only on your launch page."}</p>
      </section>
      <section>
        {heading(2, "Built with Claude", "built_with_claude")}
        {draft.built_with_claude && <UserMarkdown compact>{draft.built_with_claude}</UserMarkdown>}
        {draft.claude_stack?.length ? <p>{draft.claude_stack.join(" · ")}</p> : null}
        {draft.claude_prompt && <p className="whitespace-pre-wrap rounded-lg bg-muted p-3 font-mono text-xs">{draft.claude_prompt}</p>}
        {!draft.built_with_claude && !draft.claude_stack?.length && !draft.claude_prompt &&
          <p className="text-muted-foreground">No build details added.</p>}
      </section>
    </section>
  );
}
