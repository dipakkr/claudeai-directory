import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import styles from "./timeline.module.css";

export default function Loading() {
  const status = <span role="status" className="sr-only">Loading Claude releases…</span>;
  if (!directoryLayoutEnabled) return status;
  return <DirectoryShell>
    {status}
    <div className={styles.page} aria-hidden="true">
      <div className={styles.hero}>
        <div>
          <div className={styles.placeholder} style={{ width: "74%", height: 36 }} />
          <div className={styles.placeholder} style={{ width: "88%", marginTop: 15 }} />
          <div className={styles.placeholder} style={{ width: "60%", height: 31, marginTop: 22 }} />
        </div>
        <div className={styles.chart}><div className={styles.placeholder} style={{ height: 144 }} /></div>
      </div>
      <div className={styles.loadingBar} />
      <div className={styles.layout}>
        <div>
          <div className={styles.placeholder} style={{ width: 55, height: 24 }} />
          {[1, 2, 3, 4].map(key => (
            <div key={key} className={styles.entry}>
              <div className={styles.date}><div className={styles.placeholder} style={{ width: 49 }} /></div>
              <div className={styles.marker} />
              <div className={styles.body}>
                <div className={styles.summary}>
                  <div className={styles.placeholder} style={{ width: "62%", height: 17 }} />
                  <div className={styles.placeholder} style={{ marginBlock: 12 }} />
                  <div className={styles.placeholder} style={{ width: "82%" }} />
                  <div className={styles.placeholder} style={{ width: "28%", marginTop: 16 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.side}><div className={styles.placeholder} style={{ height: 408 }} /></div>
      </div>
    </div>
  </DirectoryShell>;
}
