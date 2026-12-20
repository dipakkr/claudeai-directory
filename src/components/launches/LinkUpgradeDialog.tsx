"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, ApiError } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import { AHREFS_SNAPSHOT } from "@/lib/domain-rating";
import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";
import type { ShowcaseProject } from "@/types";

export function LinkUpgradeDialog({ app, entry = false, triggerLabel = "Upgrade website link", triggerClassName }: {
  app: Pick<ShowcaseProject, "id" | "title">;
  entry?: boolean;
  triggerLabel?: string;
  triggerClassName?: string;
}) {
  const { viewOnly, viewExpired } = useAuth();
  const readOnly = viewOnly || viewExpired;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const config = useQuery({
    queryKey: ["launch-upgrade", "config"],
    queryFn: () => api.get<{ enabled: boolean; amount: number; currency: string }>("/sponsors/launch-upgrade/config"),
    enabled: open,
    staleTime: 60_000,
    retry: false,
  });
  const reach = useQuery({
    queryKey: ["showcase", "launch-reach"],
    queryFn: () => api.get<{ visitors_30d: number | null }>("/showcase/launch-reach"),
    enabled: open, staleTime: 300_000, retry: false,
  });
  const visitors = reach.data?.visitors_30d;
  const available = !config.isError && config.data?.enabled &&
    config.data.currency === "usd" && config.data.amount === LAUNCH_LINK_PRICE * 100;
  async function checkout() {
    if (readOnly || busy || !available) return;
    if (entry) track("launch_entry_checkout_requested");
    setBusy(true);
    setError("");
    try {
      const result = await api.post<{ url: string }>(`/sponsors/launch-upgrade/${encodeURIComponent(app.id)}/checkout`);
      const url = new URL(result.url);
      if (url.protocol !== "https:" || url.hostname !== "checkout.stripe.com") throw new Error("Invalid checkout URL");
      if (entry) track("launch_entry_checkout_redirect");
      window.location.assign(url.href);
    } catch (cause) {
      if (entry) track("launch_entry_checkout_error");
      const detail = cause instanceof ApiError ? (cause.data as { detail?: string })?.detail : null;
      setError(typeof detail === "string" ? detail : "Could not open checkout. Please try again.");
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" aria-haspopup="dialog" onClick={() => {
        if (entry) track("launch_entry_reviewed");
        setOpen(true);
      }} className={triggerClassName ?? "inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-primary hover:underline"}>
        {triggerLabel} <ArrowRight className="h-3.5 w-3.5" />
      </button>
      <DialogContent className="w-[calc(100%-2rem)] max-w-[440px] max-h-[90dvh] overflow-y-auto gap-0 rounded-[8px] p-0 sm:rounded-[8px]">
        <div className="p-5 sm:p-6">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="font-sans text-2xl font-medium leading-tight">{entry ? "Launch without a badge" : "Upgrade your website link"}</DialogTitle>
            <DialogDescription className="text-sm leading-6">{entry ? "Schedule " : "Get a dofollow website link on the launch page for "}
              <span className="font-medium text-foreground">{app.title}</span>{entry ? " without editing your website. Pay once for this launch." : "."}</DialogDescription>
          </DialogHeader>
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-border bg-secondary/40 p-4">
            <a href={AHREFS_SNAPSHOT.source} target="_blank" rel="noopener noreferrer" className="group">
              <span className="block text-xs text-muted-foreground group-hover:underline">Domain Rating ↗</span>
              <strong className="block text-2xl">{AHREFS_SNAPSHOT.rating}</strong>
              <span className="text-xs text-muted-foreground">Ahrefs · <time dateTime={AHREFS_SNAPSHOT.checked}>{new Date(AHREFS_SNAPSHOT.checked).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" })}</time></span>
            </a>
            <a href="/stats" target="_blank" rel="noopener noreferrer" className="group border-l border-border pl-3">
              <span className="block text-xs text-muted-foreground group-hover:underline">Site visitors ↗</span>
              {typeof visitors === "number" && Number.isSafeInteger(visitors) && visitors >= 0
                ? <strong className="block text-2xl tabular-nums">{visitors.toLocaleString("en-US")}</strong>
                : <span className="block text-sm leading-8">{reach.isPending ? "Loading…" : "Unavailable"}</span>}
              <span className="text-xs text-muted-foreground">Last 30 days</span>
            </a>
          </div>
          <div className="my-4 flex items-baseline gap-2">
            <span className="text-4xl font-semibold tracking-tight">${LAUNCH_LINK_PRICE}</span>
            <span className="text-sm text-muted-foreground">USD · one-time</span>
          </div>
          <ul className="space-y-2 text-sm">
            {[entry ? "Next Wednesday launch after confirmation (00:00 UTC)" : "Your website link changes from nofollow to dofollow", entry ? "Premium dofollow link when your page goes live" : "Your leaderboard position stays the same", "No subscription or ranking advantage"].map((line) => (
              <li key={line} className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{line}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">Payment must be confirmed first. Search rankings and traffic are not guaranteed.</p>
          {readOnly && <p className="mt-4 rounded-[4px] border border-border p-3 text-xs text-muted-foreground">Checkout is disabled while viewing another member’s account.</p>}
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          {!readOnly && !config.isPending && !available && <p role="alert" className="mt-4 text-sm text-muted-foreground">Checkout is temporarily unavailable. Please try again later.</p>}
          <button disabled={readOnly || busy || !available} onClick={checkout} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" />Opening checkout...</> : <>Continue to payment · ${LAUNCH_LINK_PRICE} <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="mt-3 text-center text-xs text-muted-foreground">Secure checkout with Stripe</p>
          {entry && <button type="button" disabled={busy} className="mt-1 min-h-10 w-full text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={() => setOpen(false)}>Go back to the free badge option</button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
