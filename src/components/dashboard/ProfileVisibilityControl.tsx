"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/lib/auth";
import type { User } from "@/types";

export function ProfileVisibilityControl({ user }: { user: User }) {
  const { updateProfile, viewOnly } = useAuth();
  const router = useRouter();
  const queries = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hidden = user.profile_hidden === true;

  async function changeVisibility() {
    if (saving || viewOnly) return;
    setSaving(true);
    setError(null);
    try {
      await updateProfile({ profile_hidden: !hidden });
      void queries.invalidateQueries({ queryKey: ["members"] });
      router.refresh();
      toast.success(hidden ? "Your profile is public again" : "Your profile is hidden from the directory");
    } catch {
      setError("Could not change your profile visibility. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="profile-privacy-title" className="mb-8 rounded-xl border border-border p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="profile-privacy-title" className="text-sm font-semibold text-foreground">Directory privacy</h3>
        <span role="status" className="rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
          {hidden ? "Profile hidden" : "Profile public"}
        </span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Hide your public profile, member listing and member previews. You can keep using your account and show your profile again whenever you like.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        Posts, comments and launches you publish, including their author details, remain public. Search engines may take time to remove old results.
      </p>
      <button
        type="button"
        disabled={saving || viewOnly}
        onClick={changeVisibility}
        className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
      >
        {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
        {saving ? "Saving..." : hidden ? "Show my profile" : "Hide my profile"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </section>
  );
}
