"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import IndependenceNotice from "@/components/layout/IndependenceNotice";
import { isDirectoryRoute } from "./directory-routes";
import styles from "./directory-shell.module.css";

const DirectoryFrameContext = createContext(false);
export const useDirectoryFrame = () => useContext(DirectoryFrameContext);

/** Keep the navigation and its client state above the changing route segment.
 * Children remain server-rendered; no client-only page or URL interception. */
export default function DirectoryFrame({ navigation, children, standaloneSkillSlugs }: {
  navigation: ReactNode;
  children: ReactNode;
  standaloneSkillSlugs?: string[];
}) {
  const pathname = usePathname();
  if (standaloneSkillSlugs && !isDirectoryRoute(pathname, standaloneSkillSlugs)) return children;
  return <DirectoryFrameContext.Provider value={true}>
    <div className={`${styles.tokens} ${styles.shell}`} data-directory-frame={standaloneSkillSlugs ? "persistent" : "section"}>
      <a className={styles.skip} href="#directory-content">Skip to content</a>
      {navigation}
      <div className={styles.content} id="directory-content" tabIndex={-1}>
        {children}
        <footer className={styles.footer}>
          <IndependenceNotice />
        </footer>
      </div>
    </div>
  </DirectoryFrameContext.Provider>;
}
