import { shareMetadata } from "@/lib/seo";
import ResourceFrame from "@/components/directory/ResourceFrame";
import { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { serverFetch, ServerApiError } from '@/lib/server/api';
import ProfilePageClient from './ProfilePageClient';
import type { PublicProfile } from '@/types';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ username: string }>;
};

const getProfile = cache(async (username: string): Promise<PublicProfile | null> => {
  try {
    return await serverFetch(`/users/${encodeURIComponent(username)}`, { cache: 'no-store' }) as PublicProfile;
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;

  try {
    const profile = await getProfile(username);
    if (!profile) return { title: 'User Not Found', robots: { index: false, follow: false } };
    const name = profile.name || profile.username;

    return {
      ...shareMetadata(`/u/${encodeURIComponent(username)}`, name),
      title: `${name}'s Profile`,
      description:
        profile.bio && profile.bio.length >= 70
          ? profile.bio
          : [profile.bio, `${name} builds with Claude. See their launches, posts and profile on Claude AI Directory.`].filter(Boolean).join(". "),
      alternates: { canonical: `/u/${username}` },
    };
  } catch {
    return { title: 'Profile unavailable', robots: { index: false, follow: false } };
  }
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) notFound();

  return <ResourceFrame><ProfilePageClient initialProfile={profile} /></ResourceFrame>;
}
