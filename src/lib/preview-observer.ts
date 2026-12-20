import { PreviewBudget } from "./preview-budget";

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };
let manager: ReturnType<typeof createManager> | undefined;

function createManager() {
  const budget = new PreviewBudget(2);
  const targets = new Map<Element, { stop: () => void; timer?: ReturnType<typeof setTimeout> }>();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  const update = () => budget.allow(!document.hidden && !reducedMotion.matches && !connection?.saveData && !["slow-2g", "2g"].includes(connection?.effectiveType ?? ""));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const target = targets.get(entry.target);
      if (!target) continue;
      clearTimeout(target.timer);
      if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
        // Do not start decoders for tiles the user is merely scrolling past.
        target.timer = setTimeout(() => budget.visible(entry.target, true), 200);
      } else budget.visible(entry.target, false);
    }
  }, { threshold: [0, 0.35] });
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", update);
  connection?.addEventListener("change", update);
  update();
  return {
    register(element: Element, notify: (playing: boolean) => void) {
      targets.set(element, { stop: budget.register(element, notify) });
      observer.observe(element);
      return () => {
        const target = targets.get(element);
        if (!target) return;
        clearTimeout(target.timer);
        observer.unobserve(element);
        targets.delete(element);
        target.stop();
        if (!targets.size) {
          observer.disconnect();
          document.removeEventListener("visibilitychange", update);
          reducedMotion.removeEventListener("change", update);
          connection?.removeEventListener("change", update);
          manager = undefined;
        }
      };
    },
  };
}

export function observePreview(element: Element, notify: (playing: boolean) => void) {
  if (!("IntersectionObserver" in window)) return () => {};
  manager ??= createManager();
  return manager.register(element, notify);
}
