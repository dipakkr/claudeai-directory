import Header from "@/components/layout/Header";
import type { Metadata } from "next";
import styles from "./studio.module.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <>
    <Header />
    <div className={styles.studio}>
      {children}
    </div>
  </>;
}
