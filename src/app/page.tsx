import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HomeContent from "@/components/home/HomeContent";
import GitHubBanner from "@/components/home/GitHubBanner";
import { HomeActivity, type Pulse } from "@/components/home/HomePulse";
import { reviewedAgents } from "@/data/resource-guides";
import { OrganizationSchema, WebSiteSchema } from "@/components/seo/JsonLd";
import { fetchApi } from "@/lib/api-server";
import type { Agent, MCPServer, PublicProfile, Skill } from "@/types";
import DirectoryShell, { directoryLayoutEnabled } from "@/components/directory/DirectoryShell";
import SkillOfferDialog from "@/components/home/SkillOfferDialog";
import DirectoryHome from "@/components/directory/DirectoryHome";

const TITLE = directoryLayoutEnabled ? "Claude AI Directory | Skills, design systems and MCP servers" : "Claude Directory: Agent Skills & Practical Guides";
const DESCRIPTION = directoryLayoutEnabled
  ? "Discover skills, design systems, example projects and MCP servers for building websites, presentations, images and videos with Claude."
  : "Discover downloadable skills that give Claude new capabilities. Preview real outputs, find skills for your next project, and learn with practical guides.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { images: [DEFAULT_OG_IMAGE], title: TITLE, description: DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE.url], title: TITLE, description: DESCRIPTION },
};

interface ListResponse<T> {
  data: T[];
  isCache: boolean;
}

interface MembersResponse {
  members: PublicProfile[];
}

export default async function Home() {
  if (directoryLayoutEnabled) {
    return <DirectoryShell>
      <OrganizationSchema />
      <WebSiteSchema />
      <DirectoryHome />
      <SkillOfferDialog />
    </DirectoryShell>;
  }

  const [skillsData, mcpData, agentsData, membersData] = await Promise.all([
    fetchApi<ListResponse<Skill>>("/skills?limit=100"),
    fetchApi<ListResponse<MCPServer>>("/mcp-servers?limit=200"),
    fetchApi<ListResponse<Agent>>("/agents?limit=200"),
    fetchApi<MembersResponse>("/users?per_page=12"),
  ]);
  // Live numbers and recent activity (the API caches this for a minute).
  const pulse = await fetchApi<Pulse>("/stats/pulse", { revalidate: 60 });

  const agents = agentsData?.data ?? [];
  const directoryCounts = {
    skill: skillsData?.data?.length ?? 0,
    mcp: mcpData?.data?.length ?? 0,
    agent: agents.length + reviewedAgents.filter(reviewed => !agents.some(agent => agent.id === reviewed.id)).length,
  };

  return (
    <div className="min-h-screen bg-background">
      <OrganizationSchema />
      <WebSiteSchema />
      <GitHubBanner />
      <Header />
      {pulse && <HomeActivity pulse={pulse} />}
      <main>
        <HomeContent directoryCounts={directoryCounts} members={membersData?.members ?? []} />
      </main>
      <Footer />
    </div>
  );
}
