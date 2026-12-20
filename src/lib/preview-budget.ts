type Entry = { visible: boolean; playing: boolean; notify: (playing: boolean) => void };

/** A hard decoder budget shared by every catalogue/related preview on the page. */
export class PreviewBudget {
  private entries = new Map<object, Entry>();
  private allowed = true;
  constructor(private limit = 2) {}
  register(key: object, notify: Entry["notify"]) {
    this.entries.set(key, { visible: false, playing: false, notify });
    return () => {
      const entry = this.entries.get(key);
      this.entries.delete(key);
      if (entry?.playing) entry.notify(false);
      this.reconcile();
    };
  }
  visible(key: object, visible: boolean) {
    const entry = this.entries.get(key);
    if (entry) entry.visible = visible;
    this.reconcile();
  }
  allow(allowed: boolean) { this.allowed = allowed; this.reconcile(); }
  private reconcile() {
    const available = this.allowed ? this.limit : 0;
    // Stop old players before starting replacements, including after scrolling.
    const selected = new Set([...this.entries].filter(([, entry]) => entry.visible).slice(0, available).map(([key]) => key));
    for (const [key, entry] of this.entries) if (entry.playing && !selected.has(key)) { entry.playing = false; entry.notify(false); }
    for (const [key, entry] of this.entries) if (!entry.playing && selected.has(key)) { entry.playing = true; entry.notify(true); }
  }
}
