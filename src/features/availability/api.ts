import { decodeSlots, encodeSlots, type Slots } from '@/features/availability/slots';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

const fail = (e: unknown): { ok: false; message: string } => ({
  ok: false,
  message: e instanceof Error ? e.message : 'Could not reach the server.',
});

export type MemberAvailability = {
  profileId: string;
  name: string;
  isMe: boolean;
  slots: Slots;
  /** Has this person picked any times yet? */
  added: boolean;
};

/** My saved weekly availability (`get_my_availability`). */
export async function fetchMyAvailability(): Promise<ApiResult<Slots>> {
  try {
    const { data, error } = await supabase.rpc('get_my_availability');
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: decodeSlots(data as string | null) };
  } catch (e) {
    return fail(e);
  }
}

/** Saves my weekly availability (`save_my_availability`). */
export async function saveMyAvailability(slots: Slots): Promise<ApiResult<null>> {
  try {
    const { error } = await supabase.rpc('save_my_availability', { p_slots: encodeSlots(slots) });
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}

type GroupRow = { profile_id: string; username: string | null; is_me: boolean; slots: string | null };

/** Everyone's availability in my active group (`get_group_availability`). */
export async function fetchGroupAvailability(groupId: string): Promise<ApiResult<MemberAvailability[]>> {
  try {
    const { data, error } = await supabase.rpc('get_group_availability', { p_group_id: groupId });
    if (error) return { ok: false, message: error.message };
    return {
      ok: true,
      data: ((data ?? []) as GroupRow[]).map((r) => {
        const slots = decodeSlots(r.slots);
        return {
          profileId: r.profile_id,
          name: r.username ?? 'Member',
          isMe: r.is_me,
          slots,
          added: slots.some(Boolean),
        };
      }),
    };
  } catch (e) {
    return fail(e);
  }
}