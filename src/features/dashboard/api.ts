import type { GroupInfo } from '@/features/dashboard/types';
import { toPercent } from '@/features/groups/api';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

/**
 * Reads the signed-in person's current group (one they have accepted, still forming or active)
 * through the `get_current_group` database function. Members are shown by username because
 * row-level security only lets a person read their own `person` row.
 */
const MEMBER_COLORS = ['#7A1F33', '#4F5D1F', '#A8325A', '#2F7D45', '#C1001F', '#1B1612'];

type GroupRow = {
  group_id: string;
  name: string;
  status: 'forming' | 'active';
  score: number | null;
  interests: string[] | null;
  members: { profile_id: string; username: string | null; accepted: boolean; role: string }[] | null;
};

export async function fetchCurrentGroup(): Promise<ApiResult<GroupInfo | null>> {
  try {
    const { data, error } = await supabase.rpc('get_current_group');
    if (error) return { ok: false, message: error.message };
    const row = data as GroupRow | null;
    if (!row) return { ok: true, data: null };

    return {
      ok: true,
      data: {
        id: row.group_id,
        name: row.name,
        status: row.status,
        tags: row.interests ?? [],
        avgMatch: toPercent(row.score),
        members: (row.members ?? []).map((m, i) => ({
          id: m.profile_id,
          name: m.username ?? 'Member',
          status: m.accepted ? 'accepted' : 'pending',
          color: MEMBER_COLORS[i % MEMBER_COLORS.length],
        })),
      },
    };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}