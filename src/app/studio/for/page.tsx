import { shareMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "./profiles.module.css";
import StudioBreadcrumb from "../StudioBreadcrumb";

export const metadata: Metadata = {
  ...shareMetadata("/skills/for", "Skills by role"),
  title: "Skills by profile | Claude Directory", description: "Find skills for your role and the work you need to finish.", alternates: { canonical: "/skills/for" } };

export default function ProfilesPage() {
  return <main className={styles.page}>
    <StudioBreadcrumb items={[{label:"By profile"}]}/>
    <header className={styles.hero}><span className={styles.eyebrow}>Browse by profile</span><h1>Start with the work<br/>you need to do.</h1><p>Choose your role, find your stage and pick a task. Each journey connects reusable skills with the inputs and outputs you need.</p></header>
    <Link href="/skills/for/ecommerce-founders" className={styles.profile}><span className={styles.eyebrow}>First profile · Growing collection</span><h2>Ecommerce founder</h2><p>From your first business brief to product listings, launch creative and daily operations. See what you can use today and what is still planned.</p><strong>Explore the founder journey →</strong></Link>
    <p className={styles.foot}>More profiles will follow as their workflows and examples are ready.</p>
  </main>;
}
