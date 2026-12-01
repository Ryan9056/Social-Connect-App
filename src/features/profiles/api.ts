import { getCatalog } from '@/features/interests/api';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

export type MemberProfile = {
  id: string;
  username: string;
  bio: string | null;
  interests: string[];
};

/**
 * Another member's public profile: username, bio and interests only.
 * (Real names and personality scores stay private; row-level security hides the `person` table.)
 */
export async function fetchMemberProfile(profileId: string): Promise<ApiResult<MemberProfile>> {
  try {
    const [profile, links, catalog] = await Promise.all([
      supabase.from('profile').select('profile_id, username, bio').eq('profile_id', profileId).maybeSingle(),
      supabase.from('user_interest').select('interest_id').eq('profile_id', profileId),
      getCatalog(),
    ]);
    if (profile.error) return { ok: false, message: profile.error.message };
    if (!profile.data) return { ok: false, message: 'This profile is not available.' };
    if (links.error) return { ok: false, message: links.error.message };
    if (!catalog.ok) return catalog;

    const nameById = new Map(catalog.data.map((c) => [c.id, c.name]));
    const interests = (links.data ?? [])
      .map((l) => nameById.get(l.interest_id as string))
      .filter((n): n is string => !!n)
      .sort((a, b) => a.localeCompare(b));

    return {
      ok: true,
      data: {
        id: profile.data.profile_id as string,
        username: profile.data.username as string,
        bio: (profile.data.bio as string | null) ?? null,
        interests,
      },
    };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}