import type { GroupRequest } from '@/features/groups/types';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

/**
 * Group requests. Every write goes through a database function (see groups.sql), because the
 * checks (is everyone still free? has everyone accepted?) must happen in one safe step.
 */
const fail = (message: string): { ok: false; message: string } => ({ ok: false, message });
const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Could not reach the server.');

/** 0-1 or 0-100 score -> whole percentage. */
export const toPercent = (raw: unknown): number | null =>
  raw === null || raw === undefined ? null : Math.round(Number(raw) <= 1 ? Number(raw) * 100 : Number(raw));

/** "Select group": creates the group and sends a request to every other member. */
export async function createGroupRequest(input: {
  memberIds: string[];
  name: string;
  interests: string[];
  score: number;
}): Promise<ApiResult<string>> {
  try {
    const { data, error } = await supabase.rpc('create_group_request', {
      p_member_ids: input.memberIds,
      p_name: input.name,
      p_interests: input.interests,
      p_score: input.score,
    });
    if (error) return fail(error.message);
    return { ok: true, data: data as string };
  } catch (e) {
    return fail(errorText(e));
  }
}

export type RespondResult = 'accepted' | 'active' | 'disbanded';

export async function respondToGroupRequest(groupId: string, accept: boolean): Promise<ApiResult<RespondResult>> {
  try {
    const { data, error } = await supabase.rpc('respond_to_group_request', {
      p_group_id: groupId,
      p_accept: accept,
    });
    if (error) return fail(error.message);
    return { ok: true, data: data as RespondResult };
  } catch (e) {
    return fail(errorText(e));
  }
}

type RequestRow = {
  group_id: string;
  name: string;
  score: number | null;
  interests: string[] | null;
  members: { profile_id: string; username: string | null; accepted: boolean; role: string }[] | null;
};

/** Pending invitations addressed to the signed-in person. */
export async function fetchGroupRequests(): Promise<ApiResult<GroupRequest[]>> {
  try {
    const { data, error } = await supabase.rpc('get_my_group_requests');
    if (error) return fail(error.message);
    const rows = (data ?? []) as RequestRow[];
    return {
      ok: true,
      data: rows.map((r) => ({
        groupId: r.group_id,
        name: r.name,
        score: toPercent(r.score),
        interests: r.interests ?? [],
        members: (r.members ?? []).map((m) => ({
          id: m.profile_id,
          name: m.username ?? 'Member',
          accepted: m.accepted,
          role: m.role,
        })),
      })),
    };
  } catch (e) {
    return fail(errorText(e));
  }
}