import { TRAIT_KEYS } from '@/features/personality/scoring';
import type { BigFive } from '@/features/personality/types';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

/**
 * Reads/writes the `personality_score` table (one row per person).
 * The columns are integers, so each trait is stored as the SUM of its two TIPI items (2-14),
 * which is exactly the 1-7 average x 2, so no half-points are lost. Everything outside this
 * file works with the 1-7 averages (BigFive).
 */
const toDb = (score: number) => Math.round(score * 2);
export const fromDb = (value: number) => value / 2;

export async function fetchPersonality(userId: string): Promise<ApiResult<BigFive | null>> {
  try {
    const { data, error } = await supabase
      .from('personality_score')
      .select('extraversion, agreeableness, conscientiousness, emotionalStability, openness')
      .eq('person_id', userId)
      .limit(1);
    if (error) return { ok: false, message: error.message };

    const row = data?.[0];
    if (!row) return { ok: true, data: null };

    const scores = {} as BigFive;
    for (const key of TRAIT_KEYS) {
      const value = row[key];
      if (value === null || value === undefined) return { ok: true, data: null };
      scores[key] = fromDb(Number(value));
    }
    return { ok: true, data: scores };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}

export async function savePersonality(userId: string, scores: BigFive): Promise<ApiResult<BigFive>> {
  try {
    const values = {
      extraversion: toDb(scores.extraversion),
      agreeableness: toDb(scores.agreeableness),
      conscientiousness: toDb(scores.conscientiousness),
      emotionalStability: toDb(scores.emotionalStability),
      openness: toDb(scores.openness),
    };

    const existing = await supabase
      .from('personality_score')
      .select('personality_score_id')
      .eq('person_id', userId)
      .limit(1);
    if (existing.error) return { ok: false, message: existing.error.message };

    const id = existing.data?.[0]?.personality_score_id;
    const result = id
      ? await supabase.from('personality_score').update(values).eq('personality_score_id', id)
      : await supabase.from('personality_score').insert({ person_id: userId, ...values });
    if (result.error) return { ok: false, message: result.error.message };

    return { ok: true, data: scores };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Could not reach the server.' };
  }
}