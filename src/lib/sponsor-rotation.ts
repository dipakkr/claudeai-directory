import type { SponsorCampaign } from "./sponsors";

const lastShownKey = "cad:last-floating-sponsor";
const turnMs = 10_000;

// The API can return UTC timestamps without a zone suffix.
function active(campaign: SponsorCampaign) {
  const end = campaign.ends_at;
  if (!end) return true;
  const utc = /(?:Z|[+-]\d\d:\d\d)$/i.test(end) ? end : end + "Z";
  return Date.parse(utc) > Date.now();
}

// One rotation per homepage view. Scrolling away pauses the current turn.
// Only the last displayed campaign ID survives a reload in this tab.
export function createSponsorRotation(campaigns: SponsorCampaign[]) {
  let last: string | null = null;
  try { last = sessionStorage.getItem(lastShownKey); } catch { /* Storage is optional. */ }
  let index = campaigns.findIndex(c => c.campaign_id === last);
  if (index < 0) index = Math.floor(Math.random() * campaigns.length) - 1;
  let remaining = turnMs;

  function next() {
    remaining = turnMs;
    for (let i = 0; i < campaigns.length; i++) {
      index = (index + 1) % campaigns.length;
      if (active(campaigns[index])) return campaigns[index].campaign_id;
    }
    return undefined;
  }

  let current = next();
  return {
    current() {
      if (current && !active(campaigns[index])) current = next();
      return current;
    },
    watch(card: HTMLElement, show: (id: string | undefined) => void) {
      let disposed = false;
      let visible = false;
      let started: number | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      function pause() {
        clearTimeout(timer);
        if (started !== undefined) remaining = Math.max(0, remaining - (performance.now() - started));
        started = undefined;
      }
      function update() {
        pause();
        if (disposed || !current || !visible || document.hidden || !document.hasFocus()) return;
        const interacting = card.matches(":focus-within") ||
          (window.matchMedia("(hover: hover)").matches && card.matches(":hover"));
        if (!active(campaigns[index]) || (remaining <= 0 && !interacting)) {
          current = next();
          show(current);
          if (!current) return;
        }
        try { sessionStorage.setItem(lastShownKey, current); } catch { /* Keep rotating in memory. */ }
        if (campaigns.length < 2 || interacting) return;
        started = performance.now();
        timer = setTimeout(update, remaining);
      }
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        update();
      });
      observer.observe(card);
      document.addEventListener("visibilitychange", update);
      window.addEventListener("focus", update);
      window.addEventListener("blur", pause);
      card.addEventListener("focusin", pause);
      card.addEventListener("focusout", update);
      card.addEventListener("mouseenter", update);
      card.addEventListener("mouseleave", update);
      return () => {
        disposed = true;
        pause();
        observer.disconnect();
        document.removeEventListener("visibilitychange", update);
        window.removeEventListener("focus", update);
        window.removeEventListener("blur", pause);
        card.removeEventListener("focusin", pause);
        card.removeEventListener("focusout", update);
        card.removeEventListener("mouseenter", update);
        card.removeEventListener("mouseleave", update);
      };
    },
  };
}
