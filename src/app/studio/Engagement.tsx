"use client";

import { useEffect, useState } from "react";
import { Bookmark, Download, Heart, Star } from "lucide-react";
import { trackSkillAction } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import { useSignIn } from "@/components/auth/SignInDialog";
import { commerceError, studioRequest } from "@/lib/studio-commerce";
import styles from "./commerce.module.css";

interface EngagementData {
  rating_average: number | null;
  rating_count: number;
  bookmark_count: number;
  download_count: number;
  my_rating: number | null;
  bookmarked: boolean;
  liked: boolean;
  like_count: number;
}
export default function Engagement({ slug }: { slug: string }) {
  const { user, isLoading, viewOnly } = useAuth();
  const { requireAuth } = useSignIn();
  const owner = user?.id ?? "guest";
  const [state, setState] = useState<{ owner: string; slug: string; data: EngagementData }>();
  const [revision, setRevision] = useState(0);
  const [loadError, setLoadError] = useState<{ owner: string; slug: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const data = state?.owner === owner && state.slug === slug ? state.data : undefined;
  useEffect(() => {
    if (isLoading) return;
    // This small read-only request may finish after navigation or an effect replay.
    // Ignore that result instead of aborting fetch during React's cleanup.
    let active = true;
    studioRequest<EngagementData>(`/skills/${encodeURIComponent(slug)}/engagement`).then(data => {
      if (!active) return;
      setState({ owner, slug, data });
      setLoadError(undefined);
    }).catch(() => {
      if (active) setLoadError({ owner, slug });
    });
    return () => { active = false; };
  }, [slug, owner, isLoading, revision]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const downloaded = (event: Event) => {
      if ((event as CustomEvent<{ slug: string }>).detail?.slug !== slug) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setRevision(current => current + 1), 500);
    };
    window.addEventListener("studio:downloaded", downloaded);
    return () => { window.removeEventListener("studio:downloaded", downloaded); if (timer) clearTimeout(timer); };
  }, [slug]);
  useEffect(() => {
    const refreshVisible = () => {
      if (document.visibilityState === "visible") setRevision(current => current + 1);
    };
    window.addEventListener("focus", refreshVisible);
    const interval = window.setInterval(refreshVisible, 30_000);
    return () => { window.removeEventListener("focus", refreshVisible); window.clearInterval(interval); };
  }, []);
  async function update(kind: "bookmark" | "like") {
    if (!data || viewOnly || busy) return;
    await requireAuth(kind === "bookmark" ? "save this skill" : "like this skill", async () => {
      setBusy(true); setError("");
      try {
        const active = kind === "bookmark" ? !data.bookmarked : !data.liked;
        const body = kind === "bookmark" ? { saved: active } : { liked: active };
        const updated = await studioRequest<EngagementData & { changed?: boolean }>(`/skills/${encodeURIComponent(slug)}/${kind}`, body, undefined, "PUT");
        // Repeated PUTs and resumed sign-ins may target an already active flag.
        if (updated.changed === true) {
          trackSkillAction(slug, `${kind}_${active ? "added" : "removed"}`, "skill_detail");
        }
        setState({ owner, slug, data: updated });
        setRevision(current => current + 1);
      } catch (caught) { setError(commerceError(caught)); }
      finally { setBusy(false); }
    });
  }
  if (loadError?.owner === owner && loadError.slug === slug) return <p className={styles.note}>Skill activity couldn’t be loaded. <button className={styles.retry} onClick={() => setRevision(current => current + 1)}>Retry</button></p>;
  if (!data) return <span className={styles.note} role="status">Loading activity…</span>;
  const rating = data.rating_average != null && data.rating_count > 0
    ? `${data.rating_average.toFixed(1)} out of 5 from ${data.rating_count} ratings` : "No ratings yet";
  const ratingLabel = data.my_rating ? `${rating}. Your rating is ${data.my_rating} out of 5` : rating;
  const downloads = `${data.download_count} ${data.download_count === 1 ? "download" : "downloads"}`;
  const likes = `${data.like_count} ${data.like_count === 1 ? "like" : "likes"}`;
  const bookmarks = `${data.bookmark_count} ${data.bookmark_count === 1 ? "bookmark" : "bookmarks"}`;

  return <div className={styles.engagement}>
    <div className={styles.statsRow}>
      <span title={ratingLabel}>
        <Star size={15} aria-hidden="true" fill={data.rating_count ? "currentColor" : "none"}/>
        <span className="sr-only">{ratingLabel}</span>
        <span aria-hidden="true">{data.rating_count && data.rating_average != null
          ? <><strong>{data.rating_average.toFixed(1)}</strong> ({data.rating_count})</> : "No ratings yet"}</span>
      </span>
      <span title={downloads} aria-live="polite">
        <Download aria-hidden="true" size={16}/><span aria-hidden="true">{data.download_count}</span>
        <span className="sr-only">{downloads}</span>
      </span>
      {typeof data.like_count === "number" && <button type="button" aria-pressed={data.liked}
        aria-label={`${data.liked ? "Unlike skill" : "Like skill"}, ${likes}`}
        title={`${data.liked ? "Unlike" : "Like"} · ${likes}`} disabled={busy || viewOnly} onClick={() => void update("like")}>
        <Heart size={16} aria-hidden="true" fill={data.liked ? "currentColor" : "none"}/>{data.like_count}
      </button>}
      <button type="button" aria-pressed={data.bookmarked}
        aria-label={`${data.bookmarked ? "Remove bookmark" : "Bookmark skill"}, ${bookmarks}`}
        title={`${data.bookmarked ? "Remove bookmark" : "Bookmark"} · ${bookmarks}`} disabled={busy || viewOnly} onClick={() => void update("bookmark")}>
        <Bookmark size={16} aria-hidden="true" fill={data.bookmarked ? "currentColor" : "none"}/>{data.bookmark_count}
      </button>
    </div>
    {error && <p className={styles.error} role="alert">{error}</p>}
  </div>;
}
