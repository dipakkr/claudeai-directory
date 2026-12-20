"use client";

import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import styles from "./detail.module.css";

export default function InteractivePreview({ href, title }: { href: string; title: string }) {
  const [phone, setPhone] = useState(false);

  return (
    <div className={styles.interactive}>
      <div className={styles.viewportControls} role="group" aria-label="Preview width">
        <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>
          <Monitor size={15} aria-hidden="true" /> Wide
        </button>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>
          <Smartphone size={15} aria-hidden="true" /> Phone
        </button>
      </div>
      <iframe
        className={styles.liveFrame}
        data-phone={phone}
        title={`${title} interactive preview`}
        src={href}
        sandbox="allow-scripts"
      />
    </div>
  );
}
