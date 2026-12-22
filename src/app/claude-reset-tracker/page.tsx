import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, Timer, Rss } from "lucide-react";
import ResourceFrame from "@/components/directory/ResourceFrame";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import { BreadcrumbSchema, JsonLd } from "@/components/seo/JsonLd";
import { shareImage } from "@/lib/seo";
import Tracker from "./Tracker";
import { OfferAlerts } from "./OfferActions";
import { Announcements } from "./Announcements";
import { displayDate, reviewed } from "./history";
import styles from "./tracker.module.css";

const path = "/claude-reset-tracker";
const site = "https://www.claudeai.directory";
const title = "Claude Reset Tracker – Free Resets and Usage Promotions";
const description = "Find Claude usage boosts and free resets. Check who qualifies, when to claim each offer and the original announcement.";
const image = shareImage(path, title);

export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: path, types: { "application/rss+xml": path + "/rss.xml" } },
  openGraph: { title, description, url: site + path, images: [image], type: "website" },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

const questions = [
  ["How do boosts and resets differ?", <>A boost lets your usage go further for a limited time. A banked reset restores usage when you choose to redeem it. We track promotional offers and extensions. Regular account refreshes and permanent plan changes stay out of the timeline.</>],
  ["Where do I claim a reset?", <>Open <a href="https://claude.ai/settings/usage">Settings → Usage</a> in Claude. Availability depends on your account, plan and whether you’ve already used the offer.</>],
  ["When is the next offer?", <>Anthropic has no fixed promotion schedule. We review public announcements manually. Follow the <a href="/claude-reset-tracker/rss.xml">offer feed</a> for new entries.</>],
  ["Is my usage live?", <>You enter a snapshot from Claude. Update it when your usage changes. A timer tracks time left. Only Claude can confirm your remaining allowance or whether you’ve already used an offer.</>],
  ["When does the five-hour window start?", <>Use the first message in a fresh session. If you began at 9 AM, the estimated reset is 2 PM on a day without a clock change. When Claude shows a different time, use that instead.</>],
  ["Does everyone reset on the same day?", <>Claude assigns a weekly reset schedule to each account. Check Settings → Usage for the next reset. If your plan has a separate model limit, choose the weekly limit you want to track.</>],
  ["Can I use this with Claude Code?", <>Yes. Run <code>/usage</code> and enter the time shown. If your <a href="https://code.claude.com/docs/en/statusline">status line</a> provides a <code>resets_at</code> timestamp, enter just that number under Claude Code. Never paste credentials or a session log.</>],
  ["Will this restore my limit?", <>The countdown is a reminder. Only Claude can restore usage. Check for <a href="https://support.claude.com/en/articles/17007452-what-is-a-limit-reset">optional resets</a> in your account. They don’t change the regular weekly schedule.</>],
  ["What gets saved?", <>Personal timers and usage entries stay in this browser profile. Clear them under Edit. Offer email reminders are tied to your account. Select the envelope again to cancel a pending email.</>],
] as const;

export default function ResetTrackerPage() {
  return <ResourceFrame>
    <BreadcrumbSchema items={[{ name: "Home", url: site }, { name: "Claude reset tracker", url: site + path }]} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "Claude reset tracker",
      url: site + path, description, applicationCategory: "UtilitiesApplication", operatingSystem: "Web",
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } }} />
    <main className={styles.page}>
      <PageBreadcrumb items={[{ label: "Claude reset tracker" }]} />
      <header className={styles.heading}>
        <div><h1>Claude resets & offers<span>.</span></h1>
          <p>Verified <time dateTime={reviewed}>{displayDate(reviewed)}</time></p>
        </div>
        <div className={styles.headerLinks}>
          <a href="/claude-reset-tracker/rss.xml"><Rss size={14}/> Offer RSS</a>
          <OfferAlerts />
        </div>
      </header>
      <Announcements />
      <details className={styles.personal}>
        <summary><Timer size={17}/> Personal timers <span>5-hour session and weekly reset</span><ChevronDown size={17}/></summary>
        <Tracker />
      </details>
      <div className={styles.info}>
        <section><h2>About these offers</h2>
          <p>Based on <a href="https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work">Claude’s usage guide</a>.</p>
          {questions.map(([label, body]) => <details key={label}><summary>{label}<ChevronDown size={16}/></summary><p>{body}</p></details>)}
          <div className={styles.links}>
            <Link href="/claude-code-commands">Claude Code commands</Link>
            <Link href="/anthropic-claude-release-timelines">Release timeline</Link>
          </div>
        </section>
      </div>
    </main>
  </ResourceFrame>;
}
