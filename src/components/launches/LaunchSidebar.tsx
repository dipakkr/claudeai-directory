import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Rocket } from "lucide-react";
import { SHOW_HOME_AND_LAUNCH_SPONSORS } from "@/lib/sponsors";

/** Shared sidebar for launch discovery and individual launch pages. */
export default function LaunchSidebar() {
  return (
    <aside aria-label="Launch resources" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-5">
            {SHOW_HOME_AND_LAUNCH_SPONSORS && (
              <Link href="/advertise" className="group flex flex-col items-start gap-4 rounded-xl border border-border bg-card/30 p-5 transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <span className="rounded border border-border px-1.5 py-1 text-[9px] uppercase tracking-wider text-muted-foreground">Sponsorship</span>
                <span className="text-[13px] leading-6 text-muted-foreground">Your brand here</span>
                <span className="flex w-full items-center justify-between border-t border-border pt-4 text-[11px]">Advertise with us <ArrowUpRight size={14} aria-hidden="true" /></span>
              </Link>
            )}
            <section className="rounded-xl border border-border bg-card/30 p-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Rocket size={18} aria-hidden="true" /></span>
              <h2 className="mt-4 font-sans text-[18px] font-medium tracking-tight">Your next launch starts here.</h2>
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">Built an app with Claude? Share it with the community and meet your first users.</p>
              <Link href="/launches/submit" className="mt-5 flex items-center justify-between rounded-lg cad-primary-action px-4 py-2.5 text-[12px] font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                Launch your app <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <p className="mt-3 text-[11px] text-muted-foreground">Free with a verified badge or ${LAUNCH_LINK_PRICE} once.</p>
            </section>
          </div>
        </aside>
  );
}
