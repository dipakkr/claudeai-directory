import Link from "next/link";
import styles from "./breadcrumb.module.css";

type Crumb = { label: string; href?: string };

export default function StudioBreadcrumb({ items }: { items: Crumb[] }) {
  return <nav className={styles.breadcrumb} aria-label="Breadcrumb"><ol>
    <li><Link href="/skills">All skills</Link></li>
    {items.map((item, index) => <li key={`${item.label}-${index}`}>
      <span className={styles.separator} aria-hidden="true">/</span>
      {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
    </li>)}
  </ol></nav>;
}
