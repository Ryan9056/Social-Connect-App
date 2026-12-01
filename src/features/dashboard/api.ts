import type { GroupInfo } from '@/features/dashboard/types';
import { getCatalog, getProfileId } from '@/features/interests/api';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

/**
 * Reads the signed-in person's current group from Supabase.
 * Tables: group_member (accepted memberships), group (name, status), profile (member usernames),
 * group_interest + interest (group tags), group_recomendation (compatibility score).
 * Row-level security only lets a person read their own `person` row, so other members are
 * shown by username (from `profile`) rather than real name.
 */
const MEMBER_COLORS = ['#7A1F33', '#4F5D1F', '#A8325A', '#2F7D45', '#C1001F', '#1B1612'];

const fail = (message: string): { ok: false; message: string } => ({ ok: false, message });

export async function fetchCurrentGroup(userId: string): Promise<ApiResult<GroupInfo | null>> {
  try {
    const profileId = await getProfileId(userId);
    if (!profileId.ok) return profileId;
    if (!profileId.data) return { ok: true, data: null };

    // Most recent accepted membership.
    const mine = await supabase
      .from('group_member')
      .select('group_id')
      .eq('profile_id', profileId.data)
      .eq('accepted', true)
      .order('joined_at', { ascending: false })
      .limit(1);
    if (mine.error) return fail(mine.error.message);
    const groupId = mine.data?.[0]?.group_id as string | undefined;
    if (!groupId) return { ok: true, data: null };

    const [group, members, groupInterests, catalog, rec] = await Promise.all([
      supabase.from('group').select('name').eq('group_id', groupId).maybeSingle(),
      supabase.from('group_member').select('profile_id').eq('group_id', groupId).eq('accepted', true),
      supabase.from('group_interest').select('interest_id').eq('group_id', groupId),
      getCatalog(),
      supabase
        .from('group_recomendation')
        .select('compatability_score')
        .eq('profile_id', profileId.data)
        .eq('group_id', groupId)
        .order('recomendation_date', { ascending: false })
        .limit(1),
    ]);
    if (group.error) return fail(group.error.message);
    if (!group.data) return { ok: true, data: null }; // group not visible (e.g. no longer forming/active)
    if (members.error) return fail(members.error.message);
    if (groupInterests.error) return fail(groupInterests.error.message);
    if (!catalog.ok) return catalog;
    if (rec.error) return fail(rec.error.message);

    const memberIds = (members.data ?? []).map((m) => m.profile_id as string);
    const profiles = memberIds.length
      ? await supabase.from('profile').select('profile_id, username').in('profile_id', memberIds)
      : { data: [], error: null };
    if (profiles.error) return fail(profiles.error.message);
    const usernameById = new Map((profiles.data ?? []).map((p) => [p.profile_id as string, p.username as string]));

    const nameById = new Map(catalog.data.map((c) => [c.id, c.name]));
    const tags = (groupInterests.data ?? [])
      .map((g) => nameById.get(g.interest_id as string))
      .filter((n): n is string => !!n);

    // Scores may be stored as 0-1 or 0-100; show a percentage either way.
    const raw = rec.data?.[0]?.compatability_score;
    const avgMatch = raw === null || raw === undefined ? null : Math.round(Number(raw) <= 1 ? Number(raw) * 100 : Number(raw));

    return {
      ok: true,
      data: {
        name: group.data.name as string,
        tags,
        avgMatch,
        members: memberIds.map((id, i) => ({
          id,
          name: usernameById.get(id) ?? 'Member',
          color: MEMBER_COLORS[i % MEMBER_COLORS.length],
        })),
      },
    };
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Could not reach the server.');
  }
}