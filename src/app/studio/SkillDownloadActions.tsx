"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Download, LockKeyhole, PackageOpen } from "lucide-react";
import { track } from "@/lib/analytics";
import { useSignIn } from "@/components/auth/SignInDialog";
import { commerceError, downloadSkill, money, paymentRedirect, skillInstallCommand, skillInstallPrompt, studioRequest } from "@/lib/studio-commerce";
import { compatibleHosts, skillHosts, type SkillHost } from "@/data/studio/runtime";
import SkillRuntimeCard, { type RuntimeDetails } from "./SkillRuntimeCard";
import { useCommerce } from "./useCommerce";
import styles from "./detail.module.css";

type Props = {
  runtime?: RuntimeDetails;
  directory?: boolean;
  slug: string;
  name: string;
  archive: { bytes: number; sha256?: string };
  exampleCount: number;
  checkoutCancelled?: boolean;
  kind?: "skill" | "pack";
  includedCount?: number;
  plannedAmount?: number;
};

export default function SkillDownloadActions({ runtime, directory = false, slug, name, archive, exampleCount, checkoutCancelled, kind = "skill", includedCount, plannedAmount }: Props) {
  const { user, config, library, configError, libraryError, loading, viewOnly, refresh, needsReload } = useCommerce();
  const { requireAuth, openSignIn } = useSignIn();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manualCopy, setManualCopy] = useState(false);
  const [host, setHost] = useState<SkillHost | null>(null);
  const skill = library?.skills.find(item => item.slug === slug);
  const product = config?.products.find(item => item.slug === slug);
  // A missing listing is different from a failed read or an explicitly unpriced product.
  const unlisted = Boolean(config && !product && !configError);
  const owned = Boolean(skill?.access);
  const offer = kind === "skill" && Boolean(product?.free_until && Date.parse(product.free_until) > Date.now());
  const free = offer && !owned;
  const canDownload = offer || Boolean(owned && skill?.downloadable);
  const canBuy = Boolean(!owned && !offer && config?.enabled && product?.purchasable && product.amount != null && !libraryError && !configError);
  const actionDisabled = busy || loading || viewOnly || (!canDownload && !canBuy);
  const previewOnly = directory && !owned && !offer && !loading && !configError && !libraryError && !canBuy;
  const exampleLabel = slug === "freelance-proposal-deck" ? "proposal scaffolds" : exampleCount === 1 ? "example" : "examples";
  const target = host && runtime ? skillHosts[host] : null;
  const prompt = skillInstallPrompt(slug, name, target && runtime
    ? { agent: target.name, folder: `${target.directory}/${runtime.package}` }
    : undefined);
  const accessUnknown = !canDownload && Boolean(libraryError || configError);
  function describeAccess() {
    if (loading) return { label: "" };
    if (skill?.access === "premium") return { label: "Included", terms: "With your membership" };
    if (owned) return { label: "Purchased", terms: "In your library" };
    if (free && product?.free_until) {
      // The API end instant is exclusive. Show the last eligible UTC day.
      const lastDay = new Date(Date.parse(product.free_until) - 1).toLocaleDateString("en-US", {
        timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
      });
      return { label: "Free", terms: `Through ${lastDay} (UTC)` };
    }
    if (accessUnknown) return { label: "Access unavailable" };
    if (product?.amount != null) return { label: money(product.amount, config?.currency), terms: "One-time purchase" };
    if (plannedAmount != null && (unlisted || kind === "pack")) return { label: money(plannedAmount), terms: "Planned one-time price" };
    return { label: "Price unavailable" };
  }

  function actionLabel() {
    if (busy) return canDownload ? "Preparing ZIP…" : "Opening checkout…";
    if (loading) return "Checking access…";
    if (accessUnknown) return "Access unavailable";
    if (canDownload) return user ? "Download ZIP" : "Sign in to download ZIP";
    if (owned) return "Download unavailable";
    return `Buy this ${kind}`;
  }

  const { label, terms } = describeAccess();
  const size = archive.bytes < 1024 * 1024 ? `${Math.ceil(archive.bytes / 1024)} KB` : `${(archive.bytes / 1024 / 1024).toFixed(1)} MB`;

  function selectHost(next: SkillHost | null) {
    if (next && next !== host) track("skill_setup_opened", {
      resource_id: slug, agent: next, action: host ? "switch" : "open", surface: "skill_detail",
    });
    setHost(next);
    setCopied(false);
    setManualCopy(false);
  }

  async function act(surface: "skill_detail" | "install_dialog" = "skill_detail") {
    if (actionDisabled) return;
    if (kind === "skill") track(canDownload ? "skill_download_intent" : "skill_purchase_intent", {
      resource_id: slug, surface, access: owned ? "owned" : free ? "offer" : "paid", signed_in: Boolean(user),
    });
    await requireAuth(canDownload ? `download your ${kind}` : `buy this ${kind}`, async () => {
      setBusy(true); setError(""); setDownloaded(false);
      try {
        if (canDownload) { await downloadSkill(slug, surface); setDownloaded(true); }
        else paymentRedirect((await studioRequest<{ url: string }>("/checkout", { kind: "skill", slug })).url);
      } catch (caught) { setError(commerceError(caught)); refresh(); }
      finally { setBusy(false); }
    });
  }
  async function copyPrompt() {
    if (loading || !canDownload || !user || viewOnly) return;
    try {
      await navigator.clipboard.writeText(prompt);
      track("skill_setup_copied", { resource_id: slug, agent: host ?? "generic", method: "prompt", surface: host ? "install_dialog" : "skill_detail", kind });
      setCopied(true); setManualCopy(false);
    } catch { setManualCopy(true); }
  }

  const copyButton = <button type="button" className={runtime ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-sm font-medium text-background" : styles.copyInstall} disabled={loading || !canDownload || !user || viewOnly} title={!canDownload ? "Available after purchase" : "Copy the install prompt"} aria-label={copied ? "Install prompt copied" : "Copy install prompt"} onClick={() => void copyPrompt()}>
    {copied ? <Check size={15} aria-hidden="true"/> : <Copy size={15} aria-hidden="true"/>}{copied ? "Copied" : "Copy prompt"}
  </button>;
  const copyFallback = manualCopy && <label className={styles.manualCopy}>Select and copy this install prompt<textarea readOnly value={prompt} onFocus={event => event.currentTarget.select()} rows={5}/></label>;

  return <div className={styles.downloadPanel} aria-label={kind === "pack" ? "Pack downloads" : "Skill downloads"}>
    <div className={styles.offerHeading} aria-live="polite">
      <div className={styles.purchasePrice}>
        {free && !loading && product?.amount != null && product.amount > 0 &&
          <s className={styles.regularPrice}><span className="sr-only">Regular price </span>{money(product.amount, config?.currency)}</s>}
        <strong>{loading ? <span className={styles.pricePlaceholder} aria-hidden="true" /> : label}</strong>
        {free && !loading && <span className={styles.offerBadge}>Limited-time offer</span>}
        {!free && terms && <span>{terms}</span>}
      </div>
      <span className={styles.archiveSize}>ZIP · {size}</span>
    </div>
    {free && !loading && <p className={styles.deadline}>{terms}</p>}
    <p className={styles.packageContents}>{kind === "pack" ? `${includedCount} reusable skills + a getting-started guide` : slug === "product-campaign-lockup" ? "Reusable instructions + 1 campaign with 3 posters" : slug === "swipe-panorama" ? "Reusable instructions + 1 panorama with 3 panels" : <>Reusable instructions{exampleCount ? ` + ${exampleCount} ${exampleLabel}` : " and supporting files"}</>}</p>
    {checkoutCancelled && !loading && !offer && !owned && <p className={styles.purchaseNotice} role="status">Checkout was cancelled. You can try again when you’re ready.</p>}
    <div className={styles.downloadActions} data-guided={Boolean(runtime)}>
      {previewOnly ? (
        <a className={styles.downloadPrimary} href="#prompt">View example request <ArrowUpRight size={16} aria-hidden /></a>
      ) : <button type="button" className={styles.downloadPrimary} aria-busy={loading} disabled={actionDisabled} onClick={() => void act()}>
        {canDownload ? <Download size={16} aria-hidden="true"/> : <LockKeyhole size={16} aria-hidden="true"/>}
        {actionLabel()}
      </button>}
      {runtime ? <button type="button" className={styles.installAction} aria-haspopup="dialog" onClick={() => selectHost(compatibleHosts(slug)[0])}
        aria-expanded={Boolean(host)} aria-controls={host ? `install-guide-${slug}` : undefined}>
        <PackageOpen size={16} aria-hidden="true" />{canDownload ? "Install in your agent" : "Installation guide"}
      </button> : (!directory || owned || (free && user)) && copyButton}
    </div>
    {!loading && !free && !accessUnknown && (canDownload || canBuy) && <p className={styles.downloadReassurance}>
      {owned ? "Download again from your library." : "Payment unlocks the ZIP in your library."}
    </p>}
    {(configError || libraryError) ? <p className={styles.purchaseError} role="alert">{needsReload ? libraryError : libraryError ? "We couldn’t check your purchases." : "Pricing couldn’t be loaded."} <button type="button" onClick={refresh}>{needsReload ? "Reload" : "Try again"}</button></p> : !loading && !offer && !owned && !canBuy ? (
      <p className={styles.purchaseNotice}>
        {unlisted && kind === "skill" ? "This skill isn’t available to download yet." : directory && !config?.enabled ? "Checkout is disabled." : "Checkout is not available yet."}{" "}
        <button type="button" onClick={refresh}>Check again</button>
      </p>
    ) : null}
    {owned && !canDownload && <p className={styles.purchaseNotice}>Your purchase is saved. The download is temporarily unavailable. <button type="button" onClick={refresh}>{needsReload ? "Reload" : "Try again"}</button></p>}
    {error && <p className={styles.purchaseError} role="alert">{error}</p>}
    {viewOnly && <p className={styles.purchaseNotice}>Account preview is read-only.</p>}
    <div className={styles.purchaseLinks}>
      <a className={styles.includedLink} href="#included">What’s included <ArrowUpRight size={14} aria-hidden="true" /></a>
      {user ? <Link className={styles.includedLink} href="/skills/library">
        {owned ? "Open your library" : "View your library"} <ArrowUpRight size={14} aria-hidden="true" />
      </Link> : !free && !loading && <p className={styles.purchaseNotice}>
        Already purchased? <button type="button" onClick={() => openSignIn("access your purchases")}>Sign in</button>
      </p>}
    </div>
    {canDownload && <span className={styles.copyStatus} role="status">{copied && !runtime ? "Paste it into your agent with the downloaded ZIP." : downloaded ? "Your ZIP download has started." : ""}</span>}
    {!runtime && canDownload && copyFallback}
    {runtime && <SkillRuntimeCard skill={runtime} compact setup={{
      host, select: selectHost, locked: !canDownload,
      download: canDownload ? <>
        <button type="button" disabled={actionDisabled} className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60"
          onClick={() => { if (!user) selectHost(null); void act("install_dialog"); }}>
          <Download size={15} aria-hidden/>{actionLabel()}
        </button>
        {downloaded && <span role="status">Download started</span>}
        {error && <span role="alert">{error}</span>}
      </> : null,
      command: target && canDownload && user && !viewOnly && !loading
        ? skillInstallCommand(slug, `${target.directory}/${runtime.package}`, archive.sha256) : null,
      prompt: canDownload && user && !viewOnly && !loading ? <>
        <div className="flex flex-wrap items-center gap-3">
          {copyButton}
          <span className="text-sm text-muted-foreground" role="status">{copied ? `Paste in ${target?.name} to continue.` : manualCopy ? "Select and copy the prompt below." : ""}</span>
        </div>
        <details open={manualCopy} className="pt-1">
          <summary className="cursor-pointer font-medium">View prompt</summary>
          <p className="mt-2 select-all rounded-xl bg-muted p-3 text-sm leading-relaxed [overflow-wrap:anywhere]">{prompt}</p>
        </details>
      </> : null,
    }} />}
  </div>;
}
