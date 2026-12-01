import { getProfileId } from '@/features/interests/api';
import type { MatchUser } from '@/features/matching/types';
import { fromDb } from '@/features/personality/api';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

type PoolRow = {
  profile_id: string;
  username: string | null;
  interests: string[] | null;
  extraversion: number;
  agreeableness: number;
  conscientiousness: number;
  emotional_stability: number;
  openness: number;
};

/**
 * Everyone who can be matched: active, 3+ interests, all five personality scores saved, and
 * not already in a forming/active group. Read through the `get_matching_pool` database
 * function because row-level security (rightly) hides other people's scores from the app.
 */
export async function fetchMatchingPool(userId: string): Promise<ApiResult<{ me: MatchUser | null; pool: MatchUser[] }>> {
  try {
    const [profileId, rpc] = await Promise.all([getProfileId(userId), supabase.rpc('get_matching_pool')]);
    if (!profileId.ok) return profileId;
    if (rpc.error) return { ok: false, message: rpc.error.message };

    const pool: MatchUser[] = ((rpc.data ?? []) as PoolRow[]).map((r) => ({
      id: r.profile_id,
      name: r.username ?? 'Member',
      interests: Object.fromEntries((r.interests ?? []).map((name) => [name, 1])),
      personality: {
        extraversion: fromDb(r.extraversion),
        agreeableness: fromDb(r.agreeableness),
        conscientiousness: fromDb(r.conscientiousness),
        emotionalStability: fromDb(r.emotional_stability),
        openness: fromDb(r.openness),
      },
    }));
    return { ok: true, data: { me: pool.find((u) => u.id === profileId.data) ?? null, pool } };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}