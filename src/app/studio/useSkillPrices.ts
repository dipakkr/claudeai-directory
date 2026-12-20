"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { money, type StudioConfig } from "@/lib/studio-commerce";
import { API_BASE } from "@/lib/api";
import downloads from "@/data/studio/downloads.json";

const downloadableSkills = new Set(downloads.map(skill => skill.slug));

export function skillPriceLabel(slug: string, config?: StudioConfig) {
  if (!downloadableSkills.has(slug)) return "Preview";
  const product = config?.products.find(product => product.slug === slug);
  if (product?.free_until && Date.parse(product.free_until) > Date.now()) return "Free";
  const amount = product?.amount;
  return amount != null ? money(amount, config?.currency) : "Paid skill";
}

/** Public display-only prices; checkout/library still fetch and validate fresh
 * account-specific data independently. No credentials are sent here. */
export function usePublicPrices() {
  const { data: config, refetch } = useQuery({
    queryKey: ["studio", "public-prices"],
    queryFn: async ({ signal }) => {
      const response = await fetch(`${API_BASE}/studio/config`, { signal, credentials: "omit", cache: "no-store" });
      if (!response.ok) throw new Error("Prices unavailable");
      return response.json() as Promise<StudioConfig>;
    },
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    retry: false,
  });
  const deadline = config?.products.find(item => item.free_until)?.free_until;
  useEffect(() => {
    if (!deadline) return;
    const delay = Date.parse(deadline) - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => void refetch(), delay + 100);
    return () => window.clearTimeout(timer);
  }, [deadline, refetch]);
  return config;
}

export function useSkillPrices() {
  const config = usePublicPrices();
  return (slug: string) => skillPriceLabel(slug, config);
}

export function activeSkillOffer(config?: StudioConfig) {
  const now = Date.now();
  const active = config?.products.filter(item => item.free_until && downloadableSkills.has(item.slug) && Date.parse(item.free_until) > now);
  if (!active?.length) return null;
  const end = Math.min(...active.map(item => Date.parse(item.free_until!)));
  const all = new Set(active.map(item => item.slug)).size === downloadableSkills.size;
  return { end, all };
}

export function offerDeadline(end: number) {
  // The API's end instant is exclusive. Name the last minute of the offer.
  return new Date(end - 1).toLocaleString("en-US", {
    timeZone: "UTC", month: "long", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  });
}

export function SkillOfferCopy({ fallback }: { fallback: string }) {
  const offer = activeSkillOffer(usePublicPrices());
  return offer ? `Sign in to download ${offer.all ? "individual" : "eligible"} skills free through ${offerDeadline(offer.end)}. Packs and subscriptions are separate.` : fallback;
}
