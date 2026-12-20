import Link from "next/link";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, Monitor, Smartphone, X } from "lucide-react";
import type { Listing } from "@/data/website-designs";
import BookmarkButton from "./BookmarkButton";
import styles from "./websites.module.css";

function LivePreview({ items, start, onClose }: { items: Listing[]; start: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [slug, setSlug] = useState(start);
  const [mobile, setMobile] = useState(false);
  const index = Math.max(0, items.findIndex(item => item.slug === slug));
  const item = items[index];
  const href = `/web-design-systems/${item.slug}`;

  useLayoutEffect(() => {
    // Close before unmount so the browser can return focus to the gallery button.
    const element = dialog.current!;
    function handleMessage(event: MessageEvent) {
      if (event.source === frame.current?.contentWindow && event.data === "close-design-preview") onClose();
    }
    element.showModal();
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      element.close();
    };
  }, [onClose]);

  function step(offset: number) {
    setSlug(items[(index + offset + items.length) % items.length].slug);
  }

  return <dialog ref={dialog} className={styles.lightbox} aria-labelledby="preview-name"
    onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }}>
    <div className={styles.previewBar}>
      {items.length > 1 && <div className={styles.actions}>
        <button className={styles.icon} aria-label="Previous design" onClick={() => step(-1)}><ChevronLeft size={17} /></button>
        <button className={styles.icon} aria-label="Next design" onClick={() => step(1)}><ChevronRight size={17} /></button>
      </div>}
      <h2 id="preview-name" aria-live="polite">{item.brand} <span> / {item.example}</span></h2>
      <div className={styles.devices} role="group" aria-label="Preview width">
        <button className={styles.icon} title="Full width" aria-label="Full width" aria-pressed={!mobile} onClick={() => setMobile(false)}><Monitor size={16} /></button>
        <button className={styles.icon} title="Mobile preview" aria-label="Mobile preview" aria-pressed={mobile} onClick={() => setMobile(true)}><Smartphone size={16} /></button>
      </div>
      <Link className={styles.primary} href={href} onClick={onClose}>Design system <ArrowRight size={15} aria-hidden /></Link>
      <button className={styles.icon} aria-label="Close preview" onClick={onClose}><X size={18} /></button>
    </div>
    <div className={styles.stage} data-mobile={mobile}>
      <iframe key={item.slug} ref={frame} src={`${href}/preview?gallery=1`} sandbox="allow-scripts" title={`${item.example} live preview`} />
    </div>
  </dialog>;
}

export default function WebsiteGallery({ items }: { items: Listing[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const close = useCallback(() => setSelected(null), []);
  return <>
    <ul className={styles.gallery}>
      {items.map(item => <li key={item.slug}>
        <button className={styles.cover} aria-label={`Live preview of the ${item.brand} design`}
          aria-haspopup="dialog" onClick={() => setSelected(item.slug)}>
          {/* Local captures of the standalone pages. Only the selected preview runs live. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/design-previews/${item.slug}.webp`} alt="" width={1100} height={680} loading="lazy" decoding="async" />
          <span><Maximize2 size={14} aria-hidden /> Live preview</span>
        </button>
        <div className={styles.saveDesign}><BookmarkButton slug={item.slug} brand={item.brand}/></div>
        <Link className={styles.description} href={`/web-design-systems/${item.slug}`} prefetch={false}>
          <div className={styles.brand}>
            <strong>{item.brand} <ArrowUpRight size={15} aria-hidden /></strong>
            <div className={styles.palette} aria-hidden="true">
              {item.swatches.map((color, index) => <i key={index} style={{ backgroundColor: color }} />)}
            </div>
          </div>
          <p>{item.summary}</p>
        </Link>
      </li>)}
    </ul>
    {selected && items.length > 0 && <LivePreview items={items} start={selected} onClose={close} />}
  </>;
}
