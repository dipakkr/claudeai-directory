"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import styles from "./curated.module.css";

export default function PostCover({ id, fallback }: { id: string; fallback?: string }) {
  const [failed, setFailed] = useState(false);
  return <span className={styles.cover} aria-hidden>
    {failed ? fallback ?? <BookOpen size={32} strokeWidth={1.4} /> : (
      // eslint-disable-next-line @next/next/no-img-element -- public article covers, no X embed script
      <img src={`https://pbs.twimg.com/media/${id}.jpg?name=medium`} alt="" referrerPolicy="no-referrer"
        loading={fallback ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)}
        ref={node => { if (node?.complete && !node.naturalWidth) setFailed(true); }} />
    )}
  </span>;
}
