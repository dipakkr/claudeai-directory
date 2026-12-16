"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { LaunchQuota, useLaunchQuota } from "@/hooks/use-showcase";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { openLaunchCheckout } from "@/lib/launch-checkout";
import { FREE_LAUNCHES, LAUNCH_PRICE, LAUNCH_TERMS } from "@/lib/launch-options";
import type { ShowcaseProject } from "@/types";

export function LaunchAllowance({ quota }: { quota?: LaunchQuota }) {
  return (
    <p role="status" className="rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
      {!quota ? LAUNCH_TERMS : quota.free_remaining > 0 ? (
        <><strong className="font-medium text-foreground">{quota.free_remaining} of {quota.free_limit} free launches left.</strong> After that, each launch costs ${LAUNCH_PRICE} once and includes a dofollow link.</>
      ) : (
        <><strong className="font-medium text-foreground">Your next launch costs ${LAUNCH_PRICE}.</strong> You’ve used all {quota.free_limit} free launches. Save your draft now and pay once to publish with a dofollow link.</>
      )}
    </p>
  );
}

export function LaunchPayment({ app, quota }: { app: ShowcaseProject; quota: ReturnType<typeof useLaunchQuota> }) {
  const { viewOnly } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { data } = quota;
  const ready = data?.enabled && data.free_remaining === 0 && data.amount === LAUNCH_PRICE * 100 && data.currency.toLowerCase() === "usd";

  async function checkout() {
    if (!ready || busy || viewOnly) return;
    setBusy(true);
    setError("");
    try {
      await openLaunchCheckout("publish", app.id);
    } catch (cause) {
      const detail = cause instanceof ApiError ? (cause.data as { detail?: string })?.detail : null;
      setError(typeof detail === "string" ? detail : "Could not open checkout. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-[540px] rounded-xl border border-border bg-card p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">Draft saved</p>
      <h1 className="mt-3 break-words font-sans text-2xl font-semibold tracking-tight">Publish {app.title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Your account has used all {FREE_LAUNCHES} free launches. Your draft stays private until Stripe confirms payment.
      </p>
      <div className="my-5 flex items-center justify-between gap-3 border-y border-border py-4">
        <div>
          <p className="text-sm font-medium">Launch page and dofollow link</p>
          <p className="text-sm text-muted-foreground">No badge required</p>
        </div>
        <p className="text-right"><strong className="text-2xl">${LAUNCH_PRICE}</strong><span className="block text-xs text-muted-foreground">USD · one time</span></p>
      </div>
      {viewOnly ? <p role="status" className="text-sm">Checkout is disabled while viewing another member’s account.</p>
        : quota.isPending ? <p role="status" className="text-sm">Checking availability…</p>
        : !ready ? <p role="alert" className="text-sm">Checkout is temporarily unavailable. <button className="underline" onClick={() => void quota.refetch()}>Try again</button></p>
        : <button type="button" disabled={busy} onClick={checkout} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[15px] font-medium text-primary-foreground disabled:opacity-60">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" />Opening checkout…</> : <>Continue to payment · ${LAUNCH_PRICE} <ArrowRight className="h-4 w-4" /></>}
        </button>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-5 flex justify-between gap-4 text-sm text-muted-foreground">
        <Link className="hover:underline" href={`/launches/${encodeURIComponent(app.id)}/edit`}>Edit draft</Link>
        <Link className="hover:underline" href="/dashboard?tab=submissions">Return to submissions</Link>
      </div>
    </section>
  );
}
