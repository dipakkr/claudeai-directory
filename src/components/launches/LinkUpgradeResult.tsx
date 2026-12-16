"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function LinkUpgradeResult() {
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const publish = params.has("publish");
  const action = publish ? "launch-publish" : "launch-upgrade";
  const outcome = params.get(publish ? "publish" : "upgrade");
  const slug = params.get("launch");
  const status = useQuery({
    queryKey: [action, slug],
    queryFn: async () => {
      const response = await api.get<{ published?: boolean; upgraded?: boolean }>(`/sponsors/${action}/${encodeURIComponent(slug!)}/status`);
      return (publish ? response.published : response.upgraded) === true;
    },
    enabled: outcome === "success" && !!slug,
    refetchInterval: (query) => query.state.data || query.state.dataUpdateCount >= 15 ? false : 2000,
    retry: 1,
  });
  useEffect(() => {
    if (status.data) {
      void queryClient.invalidateQueries({ queryKey: ["showcase"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  }, [status.data, queryClient]);
  if ((outcome !== "success" && outcome !== "cancelled") || !slug) return null;
  const message = outcome === "cancelled"
    ? "Checkout cancelled. Your listing has not changed."
    : status.data
      ? publish ? "Your launch is live with a dofollow link." : "Your dofollow link is now active."
      : status.isError
        ? "We couldn’t check your payment yet. Refresh this page, or contact hello@claudeai.directory."
        : publish ? "Waiting for Stripe to confirm payment. Your launch will go live once confirmed. Refresh this page to check again."
          : "Waiting for payment confirmation. Your link will upgrade once Stripe confirms payment. You can refresh this page to check again.";
  return <p role="status" className="mb-6 rounded-[6px] border border-primary/25 bg-primary/5 p-4 text-sm">{message}</p>;
}
