"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import styles from "./launch-submit.module.css";
import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";
import { useSignIn } from "@/components/auth/SignInDialog";

export function LaunchEntry({ countdown, members, loading, signedIn, readOnly, initialUrl, onContinue, onManual }: {
  countdown?: React.ReactNode; members?: React.ReactNode; loading: boolean; signedIn: boolean; readOnly: boolean;
  initialUrl: string; onContinue: (url: string) => void; onManual: (url: string) => void;
}) {
  return (
    <header className={`@container ${styles.hero}`}>
      <div className="grid items-center gap-5 @min-[690px]:grid-cols-[1fr_43%] @min-[690px]:gap-[5%]">
        <div className="min-w-0">
          <h1 className="font-sans text-[clamp(29px,4.6cqw,40px)] leading-[1.1] font-semibold tracking-[-0.05em] text-foreground">
            Launch with <span className="text-primary">Claude.</span>
          </h1>
          <p className={styles.intro}>Launch your app on Wednesday. Add a verified badge for free, or pay ${LAUNCH_LINK_PRICE} once to skip the badge and include a premium website link.</p>
          <div className="@container mt-4">{members}</div>
        </div>
        <div className="grid h-[clamp(144px,39cqw,166px)] @min-[690px]:h-[clamp(166px,21cqw,186px)]">
          {countdown}
        </div>
      </div>
      <section aria-labelledby="launch-start" className="@container mt-5 border-t border-border pt-5">
        <h2 id="launch-start" className="font-sans text-xl font-semibold tracking-tight">What are you launching?</h2>
        {loading ? <p role="status" className="mt-3 text-sm text-muted-foreground">Checking sign-in…</p>
          : readOnly ? <p className="mt-3 text-sm text-muted-foreground">Launch submission is unavailable in a read-only account view.</p>
          : <LaunchStart signedIn={signedIn} initialUrl={initialUrl} onContinue={onContinue} onManual={onManual} />}
      </section>
    </header>
  );
}

/** Step one of a launch: just the website. We read it and fill in the rest. */
function LaunchStart({ signedIn, initialUrl, onContinue, onManual }: { signedIn: boolean; initialUrl: string; onContinue: (url: string) => void; onManual: (url: string) => void }) {
  const [url, setUrl] = useState(initialUrl);
  const { openSignIn } = useSignIn();
  return (
    <div className="mt-3">
      <label htmlFor="launch-website" className="text-sm font-medium">Website URL</label>
      <form
        className="mt-1.5 flex flex-col gap-2.5 @min-[430px]:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (!signedIn) openSignIn("launch your app");
          else if (url.trim()) onContinue(url.trim());
        }}
      >
        <input
          id="launch-website"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://yourapp.com"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className={`${styles.website} min-h-12 min-w-0 flex-1 rounded-lg border border-border bg-card px-4 text-base text-foreground placeholder:text-muted-foreground`}
        />
        <button
          type="submit"
          disabled={signedIn && !url.trim()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg cad-primary-action px-5 text-sm font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40"
        >
          {signedIn ? "Continue" : "Sign in to launch"}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </form>
      {signedIn ? <button type="button" onClick={() => onManual(url.trim())} className="mt-1 inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
        Fill it in manually
      </button> : <p className="mt-2 text-sm text-muted-foreground">Sign in to continue with your website or fill in the details manually.</p>}
    </div>
  );
}

/** Visible only while the website lookup or configured draft request is pending. */
export function LaunchReading({ url }: { url: string }) {
  return (
    <section role="status" className="pt-2">
      <h2 className="font-sans text-3xl font-semibold tracking-tight">Preparing your launch…</h2>
      <p className="mt-3 break-words text-sm text-muted-foreground">
        Reading {url}. You’ll review the details before choosing how to launch.
      </p>
    </section>
  );
}
