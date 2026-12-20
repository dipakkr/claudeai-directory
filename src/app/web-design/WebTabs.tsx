"use client";

import Link from "next/link";
import { Bookmark, Layers, PanelsTopLeft } from "lucide-react";
import styles from "./gallery.module.css";

export default function WebTabs({
  current,
  templates,
  systems,
}: {
  current: "templates" | "systems" | "saved";
  templates: number;
  systems: number;
}) {
  return (
    <nav className={styles.tabs} aria-label="Web design">
      <Link href="/web-design" aria-current={current === "templates" ? "page" : undefined}>
        <PanelsTopLeft size={16} />
        Templates <small>{templates}</small>
      </Link>
      <Link href="/web-design-systems" aria-current={current === "systems" ? "page" : undefined}>
        <Layers size={16} />
        Design systems <small>{systems}</small>
      </Link>
      <Link href="/web-design?saved=1" aria-current={current === "saved" ? "page" : undefined}>
        <Bookmark size={16} />
        Saved
      </Link>
    </nav>
  );
}
