import { INTEREST_OPTIONS } from '@/features/onboarding/data/interestOptions';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

/**
 * Reads/writes a person's interests.
 * Tables: `interest` (catalog: interest_id + name) and `user_interest` (profile_id + interest_id).
 * A chip's label is matched to `interest.name`, and the link is stored against the person's
 * profile row (that is how the schema ties interests to a person).
 */
const fail = (message: string): { ok: false; message: string } => ({ ok: false, message });
const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Could not reach the server.');

/** null = this person has no profile row yet (so no interests can exist). */
export async function getProfileId(userId: string): Promise<ApiResult<string | null>> {
  const { data, error } = await supabase
    .from('profile')
    .select('profile_id')
    .eq('person_id', userId)
    .maybeSingle();
  if (error) return fail(error.message);
  return { ok: true, data: data ? (data.profile_id as string) : null };
}

export async function getCatalog(): Promise<ApiResult<{ id: string; name: string }[]>> {
  const { data, error } = await supabase.from('interest').select('interest_id, name');
  if (error) return fail(error.message);
  return { ok: true, data: (data ?? []).map((r) => ({ id: r.interest_id as string, name: r.name as string })) };
}

/** The chip ids the person has saved (empty if none yet). */
export async function fetchSavedInterestIds(userId: string): Promise<ApiResult<string[]>> {
  try {
    const profileId = await getProfileId(userId);
    if (!profileId.ok) return profileId;
    if (!profileId.data) return { ok: true, data: [] };
    const [catalog, links] = await Promise.all([
      getCatalog(),
      supabase.from('user_interest').select('interest_id').eq('profile_id', profileId.data),
    ]);
    if (!catalog.ok) return catalog;
    if (links.error) return fail(links.error.message);

    const nameById = new Map(catalog.data.map((c) => [c.id, c.name]));
    const savedNames = new Set((links.data ?? []).map((l) => nameById.get(l.interest_id as string)));
    return { ok: true, data: INTEREST_OPTIONS.filter((o) => savedNames.has(o.label)).map((o) => o.id) };
  } catch (e) {
    return fail(errorText(e));
  }
}

/** Make the person's saved interests exactly match `chipIds` (adds new, removes unticked). */
export async function saveInterests(userId: string, chipIds: readonly string[]): Promise<ApiResult<null>> {
  try {
    const profileResult = await getProfileId(userId);
    if (!profileResult.ok) return profileResult;
    if (!profileResult.data) {
      return fail('Your profile has not been created yet. Go back and finish the profile page.');
    }
    const profileId = { data: profileResult.data };
    const catalog = await getCatalog();
    if (!catalog.ok) return catalog;

    const idByName = new Map(catalog.data.map((c) => [c.name, c.id]));
    const wanted = new Set<string>();
    for (const chip of INTEREST_OPTIONS.filter((o) => chipIds.includes(o.id))) {
      const dbId = idByName.get(chip.label);
      if (!dbId) {
        return fail(`"${chip.label}" is not in the database's interest list yet. Run the interest seed SQL.`);
      }
      wanted.add(dbId);
    }

    const existing = await supabase
      .from('user_interest')
      .select('interest_id')
      .eq('profile_id', profileId.data);
    if (existing.error) return fail(existing.error.message);
    const have = new Set((existing.data ?? []).map((r) => r.interest_id as string));

    const toRemove = [...have].filter((id) => !wanted.has(id));
    const toAdd = [...wanted].filter((id) => !have.has(id));

    if (toRemove.length > 0) {
      const res = await supabase
        .from('user_interest')
        .delete()
        .eq('profile_id', profileId.data)
        .in('interest_id', toRemove);
      if (res.error) return fail(res.error.message);
    }
    if (toAdd.length > 0) {
      const res = await supabase
        .from('user_interest')
        .insert(toAdd.map((interest_id) => ({ profile_id: profileId.data, interest_id })));
      if (res.error) return fail(res.error.message);
    }
    return { ok: true, data: null };
  } catch (e) {
    return fail(errorText(e));
  }
}