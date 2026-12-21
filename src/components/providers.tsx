"use client";

import dynamic from "next/dynamic";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { SignInProvider } from "@/components/auth/SignInDialog";
import VisitorInvitation from "@/components/engagement/VisitorInvitation";
import SiteSponsor from "@/components/advertise/SiteSponsor";
import AdvertiseDialog from "@/components/advertise/AdvertiseDialog";
import { CommandMenuProvider } from "@/components/layout/CommandMenu";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import type { Reach } from "@/components/advertise/SponsorReach";
import { useState } from "react";
import type { SponsorPlacements } from "@/lib/sponsors";

const OnboardingModal = dynamic(() => import("@/components/onboarding/OnboardingModal"), { ssr: false });

function AccountOnboarding() {
    const { user } = useAuth();
    return user ? <OnboardingModal /> : null;
}

export default function Providers({ children, initialReach, initialSponsors }: { children: React.ReactNode; initialReach?: Reach | null; initialSponsors?: SponsorPlacements | null }) {
    const [queryClient] = useState(() => {
        const client = new QueryClient();
        if (initialReach) {
            const updatedAt = Date.parse(initialReach.updated_at ?? "");
            client.setQueryData(["stats", "open", 7], initialReach, { updatedAt: Number.isFinite(updatedAt) ? updatedAt : 0 });
        }
        if (initialSponsors) {
            client.setQueryData(["sponsors", "placements"], initialSponsors, { updatedAt: 0 });
        }
        return client;
    });

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
                <AuthProvider>
                    <SignInProvider>
                        <TooltipProvider>
                            <CommandMenuProvider>
                                {children}
                            </CommandMenuProvider>
                            <AccountOnboarding />
                            <SiteSponsor />
                            <AdvertiseDialog />
                            <VisitorInvitation />
                            <Toaster />
                            <Sonner />
                        </TooltipProvider>
                    </SignInProvider>
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}
