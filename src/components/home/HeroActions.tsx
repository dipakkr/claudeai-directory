"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import type { PublicProfile } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { useCommandMenu } from "@/components/layout/CommandMenu";
import { useAuth } from "@/lib/auth";
import { COMMUNITY_LABEL } from "@/lib/community-count";
import { useSignIn } from "@/components/auth/SignInDialog";

/** The hero's main action: a search field that opens the site search (⌘K). */
export function HeroSearch() {
  const { open } = useCommandMenu();
  return (
    <div className="mx-auto mt-8 w-full max-w-[560px]">
      <button
        type="button"
        onClick={open}
        className="flex h-12 w-full cursor-text items-center gap-3 rounded-full border border-border bg-card px-5 text-left text-[15px] text-muted-foreground shadow-sm transition-colors hover:border-[var(--cad-line-hover)]"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate">Search Skills, MCPs and Agents...</span>
        <kbd className="hidden rounded border border-border px-1.5 font-mono text-[11px] sm:inline">⌘K</kbd>
      </button>
    </div>
  );
}

/** Real community members below the hero actions. */
export function HeroJoin({ members }: { members: PublicProfile[] }) {
  const { isAuthenticated } = useAuth();
  const { openSignIn } = useSignIn();
  const faces = [...members.filter(member => member.avatar), ...members.filter(member => !member.avatar)].slice(0, 5);
  const className = "mx-auto mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-full text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

  const content = (
    <>
      {faces.length > 0 && <span className="flex -space-x-2" aria-hidden="true">
        {faces.map(member => <Avatar key={member.id} className="h-8 w-8 border-2 border-background">
          <AvatarImage src={member.avatar} alt="" className="object-cover" />
          <AvatarFallback className="bg-muted text-[10px] text-muted-foreground">{(member.name || member.username).slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>)}
      </span>}
      <span>{isAuthenticated ? `${COMMUNITY_LABEL} · View profiles` : `Join ${COMMUNITY_LABEL}`}</span>
    </>
  );

  return isAuthenticated ? (
    <Link href="/members" className={className}>{content}</Link>
  ) : (
    <button type="button" onClick={() => openSignIn()} className={`${className} cursor-pointer`} aria-haspopup="dialog">{content}</button>
  );
}
