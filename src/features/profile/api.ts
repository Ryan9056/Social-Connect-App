import {
    EMPTY_PROFILE,
    type ProfileField,
    type ProfileValues,
    type SavedProfile,
} from '@/features/profile/types';
import { supabase } from '@/lib/supabase';

/**
 * All Supabase reads/writes for the profile live here so screens never touch the database directly.
 * Tables: `person` (name, gender, phone, language, major) and `profile` (username).
 */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; field?: ProfileField };

const UNIQUE_VIOLATION = '23505';

export async function fetchSavedProfile(userId: string): Promise<ApiResult<SavedProfile>> {
  try {
    const [personRes, profileRes] = await Promise.all([
      supabase
        .from('person')
        .select('first_name, last_name, gender, phone, language, major')
        .eq('person_id', userId)
        .maybeSingle(),
      supabase.from('profile').select('username').eq('person_id', userId).maybeSingle(),
    ]);

    if (personRes.error) return { ok: false, message: personRes.error.message };
    if (profileRes.error) return { ok: false, message: profileRes.error.message };

    const person = personRes.data;
    const profile = profileRes.data;

    const values: ProfileValues = {
      ...EMPTY_PROFILE,
      username: profile?.username ?? '',
      firstName: person?.first_name ?? '',
      lastName: person?.last_name ?? '',
      gender: person?.gender ?? '',
      language: person?.language ?? '',
      phone: person?.phone ?? '',
      major: person?.major ?? '',
    };

    return { ok: true, data: { hasPerson: !!person, hasProfile: !!profile, values } };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}

export async function saveProfile(
  user: { id: string; email: string },
  values: ProfileValues,
  existing: SavedProfile | null,
): Promise<ApiResult<SavedProfile>> {
  const now = new Date().toISOString();

  try {
    // 1) person row (insert the first time, update after that)
    const { error: personError } = await supabase.from('person').upsert(
      {
        person_id: user.id,
        email: user.email,
        first_name: values.firstName.trim(),
        last_name: values.lastName.trim(),
        gender: values.gender,
        phone: values.phone.trim(),
        language: values.language,
        major: values.major,
        updated_at: now,
      },
      { onConflict: 'person_id' },
    );
    if (personError) return { ok: false, message: personError.message };

    // 2) profile row, which holds the unique username
    const username = values.username.trim();
    const profileError = existing?.hasProfile
      ? (await supabase.from('profile').update({ username, updated_at: now }).eq('person_id', user.id)).error
      : (await supabase.from('profile').insert({ person_id: user.id, username, active: true })).error;

    if (profileError) {
      if (profileError.code === UNIQUE_VIOLATION) {
        return { ok: false, field: 'username', message: 'That username is taken.' };
      }
      return { ok: false, message: profileError.message };
    }

    return { ok: true, data: { hasPerson: true, hasProfile: true, values } };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}