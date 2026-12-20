import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Linkedin, Mail, ShieldCheck } from "lucide-react";
import ResourceFrame from "@/components/directory/ResourceFrame";
import { SOCIAL_LINKS } from "@/lib/social";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  ...shareMetadata("/contact", "Contact us"),
  title: "Contact us",
  description: "Contact Claude AI Directory for support, corrections, privacy questions and personal data requests.",
  alternates: { canonical: "/contact" },
};

const email = "hello@claudeai.directory";

export default function ContactPage() {
  return (
    <ResourceFrame>
      <main className={styles.page}>
        <header className={styles.hero}>
          <h1>Get in <em>touch.</em></h1>
          <p>Email us directly. No sign-in required.</p>
          <a href={`mailto:${email}`}>{email} <ArrowUpRight size={18} aria-hidden /></a>
          <svg aria-hidden viewBox="0 0 210 154" className={styles.envelope}>
            <g transform="rotate(-10 105 77)" stroke="#813d2b" strokeWidth="2" strokeLinejoin="round">
              <path fill="#c65d39" d="M25 60 99 12Q105 8 111 12L185 60V140H25Z"/>
              <rect x="45" y="32" width="120" height="95" rx="6" fill="#fff6e8"/>
              <path stroke="#dba38c" strokeWidth="4" strokeLinecap="round" d="M63 53h52M63 66h82M63 79h60"/>
              <path fill="#f09870" d="M25 60 105 109 185 60V132Q185 140 177 140H33Q25 140 25 132Z"/>
              <path fill="#ed8155" d="M26 136 97 91Q105 86 113 91L184 136Q182 140 177 140H33Q28 140 26 136Z"/>
            </g>
          </svg>
        </header>
        <div className={styles.channels}>
          <a href={`mailto:${email}?subject=Claude%20AI%20Directory%20support`}>
            <Mail aria-hidden /><div><h2>Support and corrections</h2><p>For account help, broken links or listing updates, include the page URL and a short description.</p></div>
            <span>Email support <ArrowUpRight aria-hidden /></span>
          </a>
          <a id="privacy" href={`mailto:${email}?subject=Personal%20data%20request`}>
            <ShieldCheck aria-hidden /><div><h2>Privacy and personal data</h2><p>Ask a privacy question, withdraw consent or request access to your data.</p></div>
            <span>Email a privacy request <ArrowUpRight aria-hidden /></span>
          </a>
          <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin aria-hidden /><div><h2>LinkedIn</h2><p>{SOCIAL_LINKS.linkedin.replace("https://www.", "")}</p></div>
            <span>Visit our page <ArrowUpRight aria-hidden /></span>
          </a>
        </div>
        <section className={styles.requests} aria-label="Personal data requests">
          <details>
            <summary>What to include in a data request <ChevronDown size={17} aria-hidden /></summary>
            <p>Send from your account email if possible. Include the profile or content links and tell us whether you want a copy, a correction or deletion.</p>
            <p>We may need to verify that the data is yours. Leave passwords, payment details and identity documents out of your initial email.</p>
            <p>Hiding a profile or removing a listing leaves stored data in place. Ask for deletion explicitly. See our <Link href="/privacy">privacy policy</Link>.</p>
          </details>
          <a href={`mailto:${email}?subject=Delete%20my%20personal%20data`}>Request deletion of my data</a>
          <p>Email links open your mail app. You choose when to send.</p>
        </section>
      </main>
    </ResourceFrame>
  );
}
