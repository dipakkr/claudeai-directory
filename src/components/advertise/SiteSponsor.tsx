"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { FloatingSponsor } from "@/components/directory/HomeSponsorLink";
import { useSponsorView } from "@/hooks/useSponsorTracking";
import { api } from "@/lib/api";
import { eligibleSponsors, type SponsorPlacements } from "@/lib/sponsors";

function PageSponsor() {
  const view = useSponsorView();
  const { data } = useQuery({
    queryKey: ["sponsors", "placements"],
    queryFn: () => api.get<SponsorPlacements>("/sponsors/placements"),
    select: eligibleSponsors,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
  return data?.length ? <FloatingSponsor campaigns={data} view={view} /> : null;
}

export default function SiteSponsor() {
  const pathname = usePathname();
  // The homepage grid manages its own floating card and shares its view ID.
  return pathname && pathname !== "/" ? <PageSponsor key={pathname} /> : null;
}
