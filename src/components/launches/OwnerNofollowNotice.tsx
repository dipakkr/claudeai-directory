"use client";

import { LinkUpgradeDialog } from "./LinkUpgradeDialog";

import { useAuth } from "@/lib/auth";
import { LAUNCH_LINK_PRICE } from "@/lib/launch-options";

/** Shown only to the maker of a launch without a dofollow link: what it means and how to fix it. */
export function OwnerNofollowNotice({ slug, title, authorId, canUpgrade }: {
  slug: string;
  title: string;
  authorId?: string;
  canUpgrade: boolean;
}) {
  const { user } = useAuth();
  if (!user || user.id !== authorId) return null;
  return (
    <div className="mt-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Only you see this</p>
      <div className="mt-2 flex flex-col gap-3 rounded-[12px] border border-primary/30 bg-primary/[0.05] px-4 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-foreground">
            Your link is <span className="font-mono text-primary">nofollow</span>
          </p>
          <p className="mt-1 text-[13.5px] leading-6 text-muted-foreground">
            {canUpgrade
              ? `Upgrade your website link to dofollow for a one-time payment of $${LAUNCH_LINK_PRICE}. Your leaderboard position stays the same.`
              : `The top three earn a free dofollow link when voting closes Wednesday at 00:00 UTC. Other launches can upgrade for $${LAUNCH_LINK_PRICE} after results are final.`}
          </p>
        </div>
        {canUpgrade && (
          <LinkUpgradeDialog
            app={{ id: slug, title }}
            triggerClassName="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90"
          />
        )}
      </div>
    </div>
  );
}
