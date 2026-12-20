"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LockKeyhole, Rocket, Search, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import gallery from "@/app/explore/builder.module.css";
import heroStyles from "@/components/directory/directory-hero.module.css";
import { SignInButton } from "@/components/auth/SignInDialog";
import indexStyles from "@/components/directory/directory-index.module.css";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import {
  MEMBER_PREVIEW_LIMIT, MEMBERS_SEARCH_LIMIT, recentMembersQuery, uniqueMembers, useMembers,
  type MemberFilters, type MemberSort, type MembersResponse,
} from "@/hooks/use-members";
import { useAuth } from "@/lib/auth";
import { COMMUNITY_LABEL } from "@/lib/community-count";
import type { PublicProfile } from "@/types";
import styles from "./members.module.css";

const AVATAR_HUES = [14, 32, 48, 95, 160, 195, 225, 265, 320];

function hueFor(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return AVATAR_HUES[hash % AVATAR_HUES.length];
}

function Avatar({ member, portrait = false }: { member: PublicProfile; portrait?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      aria-hidden="true"
      className={`${styles.avatar} ${styles.avatarFallback}`}
      style={{ backgroundColor: `hsl(${hueFor(member.username)} 42% 35%)` }}
    >
      {(member.name?.trim() || member.username)[0]?.toUpperCase()}
      {member.avatar && !failed && (
        // eslint-disable-next-line @next/next/no-img-element -- member avatars are remote, user-supplied images
        <img
          src={member.avatar}
          alt=""
          width={portrait ? 42 : 40}
          height={portrait ? 42 : 40}
          loading={portrait ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          ref={(image) => {
            if (image && image.complete && image.naturalWidth === 0) setFailed(true);
          }}
          className={styles.avatar}
        />
      )}
    </span>
  );
}

function MembersIntro({ preview, canBrowse, onShowAll }: {
  preview?: MembersResponse;
  canBrowse: boolean;
  onShowAll: () => void;
}) {
  // Guests use the same nine members in both the portraits and the grid.
  const recentQuery = useQuery({
    ...recentMembersQuery,
    enabled: canBrowse,
    refetchInterval: 60_000,
    retry: 1,
  });
  const data = canBrowse ? recentQuery.data ?? preview : preview;
  const members = data?.members ?? [];
  const portraits = members.filter((person) => person.avatar);
  const recent = portraits.concat(members.filter((person) => !person.avatar)).slice(0, 10);

  return (
    <header className={styles.welcome}>
      <div className={styles.memberLabel}>
        <Users size={14} aria-hidden />
        <span>{COMMUNITY_LABEL}</span>
      </div>
      <h1 className={styles.memberHeading}>Meet the <span>community.</span></h1>
      <nav className={styles.faces} aria-label="Recently joined members">
        {recent.map((member) => (
          <Link
            key={member.username}
            className={styles.face}
            href={`/u/${encodeURIComponent(member.username)}`}
            prefetch={false}
            aria-label={`${member.name?.trim() || member.username} (@${member.username})`}
          >
            <Avatar key={member.avatar} member={member} portrait />
            <span className={styles.tip} aria-hidden>@{member.username}</span>
          </Link>
        ))}
        {data && data.total > 10 && (
          <a href="#all-members" onClick={onShowAll} aria-label={`Browse ${data.total.toLocaleString("en-US")} public profiles`} className={`${styles.face} ${styles.seeAll}`}>10+</a>
        )}
      </nav>
    </header>
  );
}

const MemberCard = memo(function MemberCard({ member }: { member: PublicProfile }) {
  const name = member.name?.trim() || member.username;
  const profession = member.profession === "Other" ? member.profession_detail : member.profession;
  const summary = profession?.trim() || member.bio?.trim() || member.latest_launch?.title;
  const launchCount = member.launch_count ?? 0;
  const launchLabel = `${launchCount} ${launchCount === 1 ? "app launched" : "apps launched"}`;
  return (
    <Link prefetch={false} href={`/u/${encodeURIComponent(member.username)}`} className={styles.tile}>
      <Avatar key={member.avatar ?? ""} member={member} />
      <span className={styles.identity}>
        <span className={styles.name} title={name}>{name}</span>
        <span className={styles.details}>
          <span className={styles.handle}>@{member.username}</span>
          {summary && <span className={styles.summary} title={summary}>{summary}</span>}
        </span>
      </span>
      {launchCount > 0 ? (
        <span className={styles.launches} title={member.latest_launch ? `${launchLabel}. Latest: ${member.latest_launch.title}` : launchLabel}>
          <Rocket size={13} aria-hidden="true" />
          <span aria-hidden="true">{launchCount}</span>
          <span className="sr-only">{launchLabel}</span>
        </span>
      ) : <ArrowUpRight className={styles.profileArrow} size={15} aria-hidden />}
    </Link>
  );
});

function MemberCardSkeleton() {
  return (
    <div className={styles.tile} aria-hidden="true">
      <Skeleton className={styles.avatar} />
      <span className={styles.identity}>
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="mt-1.5 h-2.5 w-1/2" />
      </span>
    </div>
  );
}

export default function MembersClient({ initialData, initialFilters, builderPreview }: {
  initialData: MembersResponse | null;
  initialFilters: MemberFilters;
  builderPreview: boolean;
}) {
  const [searchInput, setSearchInput] = useState(initialFilters.search);
  const [sort, setSort] = useState<MemberSort>(initialFilters.sort);
  const search = useDebounce(searchInput.trim(), 250);
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const canBrowse = !isAuthLoading && isAuthenticated;
  const searchPending = canBrowse && search !== searchInput.trim();
  const {
    data, fetchNextPage, hasNextPage, isError, isFetchNextPageError,
    isFetching, isFetchingNextPage, isPending, refetch,
  } = useMembers({ search, sort }, canBrowse, initialData);
  const members = useMemo(() => uniqueMembers(data?.pages ?? []), [data]);
  const total = data?.pages.at(-1)?.total ?? 0;
  const sentinel = useRef<HTMLDivElement>(null);
  const manual = typeof IntersectionObserver === "undefined";
  const initialError = isError && !data;
  const incomplete = canBrowse && Boolean(data) && !hasNextPage && !isFetching && members.length < total;
  const locked = !canBrowse && members.length > 0 && members.length < total;

  useEffect(() => {
    const target = sentinel.current;
    if (!canBrowse || !target || searchPending || !hasNextPage || isFetching || isFetchNextPageError) return;
    if (typeof IntersectionObserver === "undefined") return;
    let active = true;
    const observer = new IntersectionObserver((entries) => {
      if (!active || !entries.some(entry => entry.isIntersecting)) return;
      active = false;
      observer.disconnect();
      void fetchNextPage({ cancelRefetch: false });
    }, { rootMargin: "0px 0px 600px" });
    observer.observe(target);
    return () => { active = false; observer.disconnect(); };
  }, [canBrowse, searchPending, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage, data?.pages.length]);

  const count = (value: number) => value.toLocaleString("en-US");
  return (
    <main className={`${builderPreview ? gallery.container : styles.standard} ${styles.members}`}>
      {builderPreview && <MembersIntro
        preview={canBrowse ? initialData ?? undefined : data?.pages[0]}
        canBrowse={canBrowse}
        onShowAll={() => setSearchInput("")}
      />}
      <section className={builderPreview ? indexStyles.index : undefined} id="all-members" aria-label="Public profiles">
        {builderPreview ? (
          <div className={styles.listHeading}>
            <h2 className={styles.allTitle}>{canBrowse ? "Public profiles" : "Recently joined"}</h2>
            <Link href="/feed" className={styles.feedLink}>Community feed <ArrowRight size={14} aria-hidden /></Link>
          </div>
        ) : <header className={indexStyles.heading}>
          <div>
            <h1 className={indexStyles.title}>Community members</h1>
            <p className={indexStyles.description}>Meet people building with Claude and see what they’re making.</p>
          </div>
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Users size={16} aria-hidden />{COMMUNITY_LABEL}
          </span>
        </header>}

        {canBrowse && <div className={`${indexStyles.toolbar} ${styles.controls}`}>
          <label className={indexStyles.search}>
            <Search className={indexStyles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              maxLength={MEMBERS_SEARCH_LIMIT}
              placeholder="Search by name, handle or role…"
              aria-label="Search members"
            />
          </label>
          <select
            aria-label="Sort members"
            className={indexStyles.select}
            value={sort}
            onChange={(event) => setSort(event.target.value === "name" ? "name" : "recent")}
          >
            <option value="recent">Recently joined</option>
            <option value="name">Name A to Z</option>
          </select>
        </div>}

        {canBrowse && <p className={styles.resultCount} aria-live="polite">
          {searchPending ? "Searching for members…" : data && (
            <>Showing {count(members.length)} of {count(total)} public {total === 1 ? "profile" : "profiles"}</>
          )}
        </p>}
        <div className={styles.results} aria-busy={searchPending || isPending || isFetchingNextPage}>
          {isPending ? (
            <div className={styles.grid} role="status" aria-label="Loading members">
              {Array.from({ length: canBrowse ? 12 : MEMBER_PREVIEW_LIMIT }, (_, index) => <MemberCardSkeleton key={index} />)}
            </div>
          ) : initialError ? (
            <div className={styles.empty} role="alert">
              <p>Couldn’t load members.</p>
              <button type="button" className={indexStyles.action} onClick={() => void refetch()}>Try again</button>
            </div>
          ) : members.length === 0 ? (
            <div className={styles.empty}>
              <Users size={22} aria-hidden="true" />
              <p>{canBrowse && search ? "No profiles match your search." : "No public profiles yet."}</p>
              {canBrowse && search && <button type="button" className={indexStyles.action} onClick={() => setSearchInput("")}>Clear search</button>}
            </div>
          ) : (
            <div className={styles.grid}>
              {members.map((member) => <MemberCard key={member.id || member.username} member={member} />)}
              {isFetchingNextPage && Array.from({ length: 6 }, (_, index) => <MemberCardSkeleton key={`pending-${index}`} />)}
            </div>
          )}
        </div>

        {locked && (
          <div className={styles.lock}>
            <span className={styles.lockIcon}><LockKeyhole size={18} aria-hidden /></span>
            <div>
              <h2>See all {count(total)} public profiles</h2>
              <p>Search by name, username or role and see what people are building.</p>
            </div>
            <SignInButton reason="browse public profiles" className={heroStyles.primary}>
              Sign in to continue <ArrowRight size={15} aria-hidden />
            </SignInButton>
          </div>
        )}
        {canBrowse && hasNextPage && (
          <div className={styles.more} ref={sentinel}>
            {isFetchNextPageError && <p role="alert">Couldn’t load more members.</p>}
            {isFetchingNextPage && <span role="status">Loading members…</span>}
            {(manual || isFetchNextPageError) && !isFetchingNextPage && <button
              type="button"
              className={indexStyles.action}
              disabled={isFetching || searchPending}
              onClick={() => void fetchNextPage({ cancelRefetch: false })}
            >
              {isFetchNextPageError ? "Try loading more" : "Load more members"}
            </button>}
          </div>
        )}
        {incomplete && (
          <div className={styles.more}>
            <p role="status">More members are temporarily unavailable.</p>
            <button type="button" className={indexStyles.action} onClick={() => void refetch()}>Retry directory</button>
          </div>
        )}
      </section>
    </main>
  );
}
