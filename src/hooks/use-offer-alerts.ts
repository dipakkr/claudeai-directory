"use client";

import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";

const change = "cad:offer-alerts";
function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useOfferPreference() {
  const { user, viewOnly } = useAuth();
  const key = user?.id && !viewOnly ? change + ":" + user.id : null;
  const snapshot = useSyncExternalStore(subscribe, () => {
    try { return key ? localStorage.getItem(key) : null; } catch { return null; }
  }, () => null);

  function save(ids: string[] | null) {
    if (!key) return false;
    try {
      if (ids === null) localStorage.removeItem(key);
      else localStorage.setItem(key, ids.join("|"));
      window.dispatchEvent(new Event(change));
      return true;
    } catch { return false; }
  }

  return { enabled: snapshot !== null, seen: snapshot?.split("|") ?? [], save };
}

type Entry = { id: string; title: string; body: string; created_at: string; ends: string };
export function useOfferAlerts() {
  const { enabled, seen, save } = useOfferPreference();
  const { data } = useQuery<Entry[]>({
    queryKey: ["claude-offer-alerts"],
    enabled,
    staleTime: 5 * 60_000,
    refetchInterval: enabled ? 15 * 60_000 : false,
    retry: false,
    queryFn: async ({ signal }) => {
      const res = await fetch("/claude-reset-tracker/offers.json", { signal, credentials: "omit", cache: "no-cache" });
      if (!res.ok) throw new Error("Cannot load offers");
      const entries = await res.json() as Entry[];
      const now = Date.now();
      return entries.filter(item => Date.parse(item.created_at) <= now && now < Date.parse(item.ends));
    },
  });
  const items = enabled ? (data ?? []).map(entry => ({
    ...entry, read: seen.includes(entry.id), link: "/claude-reset-tracker",
  })) : [];
  return {
    items, unread: items.filter(item => !item.read).length,
    markRead: () => save(items.map(item => item.id)),
  };
}
