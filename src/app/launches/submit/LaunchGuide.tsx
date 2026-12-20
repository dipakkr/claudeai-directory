import styles from "./launch-submit.module.css";
import { CalendarCheck, FilePenLine, Plus, Rocket } from "lucide-react";

import { BreadcrumbSchema, JsonLd } from "@/components/seo/JsonLd";
import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";

const SITE = "https://www.claudeai.directory";

const STEPS = [
  { icon: FilePenLine, title: "Add your app", body: "Enter your website or fill in the details manually." },
  { icon: CalendarCheck, title: "Choose how to launch", body: `Verify a website badge for free or pay $${LAUNCH_LINK_PRICE} once for a premium link.` },
  { icon: Rocket, title: "Share your page", body: "Launches go live on Wednesdays at 00:00 UTC. Share your page when voting opens." },
];

export const LAUNCH_FAQ = [
  { q: "What can I launch?", a: "Share an app, MCP server, skill, agent, plugin or workflow built with or for Claude." },
  { q: "Is it free to launch?", a: `Verify a linked badge on your site to launch for free. To launch without changing your site, pay $${LAUNCH_LINK_PRICE} once per app. Both options enter the same weekly vote.` },
  { q: "Can I edit my listing?", a: "Open Submissions in your dashboard to change your listing and check your launch date. The website address stays fixed." },
  { q: "How do I earn a badge?", a: "The three apps with the most votes each week earn a Built with Claude badge. Earlier submissions win ties. Find your badge in Submissions after voting closes on Wednesday at 00:00 UTC." },
  { q: "Do I get a dofollow link?", a: `Paid launches include the link at publication. The top three earn a permanent dofollow link for free. Other free listings can upgrade their nofollow link for a one-time fee of $${LAUNCH_LINK_PRICE} after weekly results are final.` },
];

export function LaunchGuide({ leaders }: { leaders: React.ReactNode }) {
  return (
    <div className="@container mt-8 space-y-9">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE },
          { name: "Launches", url: `${SITE}/launches` },
          { name: "Launch your app", url: `${SITE}/launches/submit` },
        ]}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: LAUNCH_FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />

      <section id="how-it-works" className="scroll-mt-28">
        <h2 className="font-sans text-xl font-semibold tracking-tight">How it works</h2>
        <ol className="mt-4 grid gap-4 @min-[660px]:grid-cols-3 @min-[660px]:gap-6">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon size={18} strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <h3 className="font-sans text-[15px] font-semibold tracking-tight">{title}</h3>
                <p className="mt-0.5 text-[13px] leading-5 text-pretty text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.panels}>
        {leaders && <section aria-labelledby="top-launches" className={styles.leaders}>{leaders}</section>}
        <section aria-labelledby="launch-questions" className={styles.questions}>
          <h2 id="launch-questions" className="font-sans text-xl font-semibold tracking-tight">Launch questions</h2>
          {LAUNCH_FAQ.map(({ q, a }) => (
            <details key={q} className={`group ${styles.question}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 min-h-12 py-3.5 text-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <h3 className="font-sans font-medium">{q}</h3>
                <Plus size={16} className="shrink-0 text-muted-foreground group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-[68ch] pb-4 text-sm leading-6 text-muted-foreground">{a}</p>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
