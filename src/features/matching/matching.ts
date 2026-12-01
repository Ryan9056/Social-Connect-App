/**
 * Social Connect matching core. Pure TypeScript, no React / Supabase imports,
 * so it can later move unchanged into an Edge Function.
 *
 * Refactored from the original matching.ts: availability is gone (collected after a
 * group forms) and TIPI scoring lives in features/personality. Weights are starting
 * points to tune with real meetup feedback.
 */
import { MATCHING } from '@/features/matching/config';
import type { InterestVector, MatchUser, SharedInterest, SuggestedGroup, SuggestionResult } from '@/features/matching/types';
import { TRAIT_KEYS } from '@/features/personality/scoring';
import type { BigFive } from '@/features/personality/types';

export const TRAIT_WEIGHTS: Record<keyof BigFive, number> = {
  extraversion: 1,
  agreeableness: 1,
  conscientiousness: 1,
  emotionalStability: 1,
  openness: 1,
};

export const WEIGHTS = { interests: 0.65, personality: 0.35 };

/** 1 = identical profile, 0 = maximally different (traits live on a 1-7 scale). */
export function personalitySimilarity(a: BigFive, b: BigFive): number {
  let num = 0;
  let den = 0;
  for (const t of TRAIT_KEYS) {
    const w = TRAIT_WEIGHTS[t];
    num += w * (1 - Math.abs(a[t] - b[t]) / 6);
    den += w;
  }
  return num / den;
}

/** Rare interests count for more than popular ones. Compute once per pool. */
export function interestIdf(users: { interests: InterestVector }[]): Record<string, number> {
  const df: Record<string, number> = {};
  for (const u of users) for (const k of Object.keys(u.interests)) df[k] = (df[k] ?? 0) + 1;
  const idf: Record<string, number> = {};
  for (const [k, c] of Object.entries(df)) idf[k] = Math.log(1 + users.length / c);
  return idf;
}

/** IDF-weighted cosine similarity, 0-1. */
export function interestSimilarity(a: InterestVector, b: InterestVector, idf: Record<string, number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [k, v] of Object.entries(a)) {
    const w = idf[k] ?? 1;
    na += (v * w) ** 2;
    if (k in b) dot += v * w * (b[k] * w);
  }
  for (const [k, v] of Object.entries(b)) nb += (v * (idf[k] ?? 1)) ** 2;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

export function pairScore(a: MatchUser, b: MatchUser, idf: Record<string, number>): number {
  const interests = interestSimilarity(a.interests, b.interests, idf);
  if (!a.personality || !b.personality) return interests;
  return WEIGHTS.interests * interests + WEIGHTS.personality * personalitySimilarity(a.personality, b.personality);
}

/** Blend of mean and weakest pair, so one outlier drags the group down. */
export function groupScore(members: MatchUser[], pair: (a: MatchUser, b: MatchUser) => number): number {
  if (members.length < 2) return 0;
  let sum = 0;
  let min = Infinity;
  let n = 0;
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const s = pair(members[i], members[j]);
      sum += s;
      n++;
      if (s < min) min = s;
    }
  }
  return 0.7 * (sum / n) + 0.3 * min;
}

/** Interests held by at least `fraction` of the group, most common (then rarest) first. */
export function sharedInterests(
  members: MatchUser[],
  idf: Record<string, number>,
  fraction = MATCHING.SHARED_INTEREST_FRACTION,
): SharedInterest[] {
  const counts = new Map<string, number>();
  for (const m of members) for (const k of Object.keys(m.interests)) counts.set(k, (counts.get(k) ?? 0) + 1);
  const needed = Math.ceil(members.length * fraction);
  return [...counts.entries()]
    .filter(([, c]) => c >= needed)
    .sort((a, b) => b[1] - a[1] || (idf[b[0]] ?? 0) - (idf[a[0]] ?? 0) || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

/** Small seeded PRNG (mulberry32) so the same user gets the same suggestions. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Suggest up to GROUP_COUNT groups (each containing `me`), best first.
 * Each search is seeded swap hill-climbing over the closest candidates; later suggestions
 * are pushed away from earlier ones so the list isn't five near-copies.
 */
export function suggestGroups(me: MatchUser, pool: MatchUser[]): SuggestionResult {
  const everyone = pool.some((u) => u.id === me.id) ? pool : [me, ...pool];
  if (everyone.length < MATCHING.MIN_POOL_SIZE) return { status: 'too_few', poolSize: everyone.length };

  const idf = interestIdf(everyone);
  const cache = new Map<string, number>();
  const pair = (a: MatchUser, b: MatchUser) => {
    const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    let v = cache.get(key);
    if (v === undefined) {
      v = pairScore(a, b, idf);
      cache.set(key, v);
    }
    return v;
  };

  const candidates = everyone
    .filter((u) => u.id !== me.id)
    .sort((a, b) => pair(me, b) - pair(me, a) || a.id.localeCompare(b.id))
    .slice(0, MATCHING.CANDIDATE_CAP);
  const others = Math.min(MATCHING.GROUP_SIZE - 1, candidates.length);
  if (others < 2) return { status: 'none' };

  const rand = rng(hashString(me.id));
  const chosen: SuggestedGroup[] = [];

  const overlapPenalty = (members: MatchUser[]) => {
    let worst = 0;
    for (const g of chosen) {
      const ids = new Set(g.members.map((m) => m.id));
      const overlap = members.filter((m) => m.id !== me.id && ids.has(m.id)).length;
      worst = Math.max(worst, overlap);
    }
    // Over the allowed overlap, the penalty is steep enough that such groups lose.
    return worst > MATCHING.MAX_OVERLAP ? 1 + worst : 0;
  };
  const objective = (members: MatchUser[]) => groupScore(members, pair) - overlapPenalty(members);

  for (let rank = 0; rank < MATCHING.GROUP_COUNT; rank++) {
    let best: MatchUser[] | null = null;
    let bestValue = -Infinity;

    for (let restart = 0; restart < 12; restart++) {
      // Restart 0 starts from the closest candidates; the rest start random.
      const start = restart === 0 ? candidates.slice(0, others) : shuffle(candidates, rand).slice(0, others);
      const group = [me, ...start];
      let value = objective(group);

      for (let pass = 0; pass < 20; pass++) {
        let improved = false;
        for (let slot = 1; slot < group.length; slot++) {
          for (const c of candidates) {
            if (group.includes(c)) continue;
            const old = group[slot];
            group[slot] = c;
            const next = objective(group);
            if (next > value + 1e-9) {
              value = next;
              improved = true;
            } else {
              group[slot] = old;
            }
          }
        }
        if (!improved) break;
      }
      if (value > bestValue) {
        bestValue = value;
        best = [...group];
      }
    }
    if (!best) break;

    const score = groupScore(best, pair);
    const shared = sharedInterests(best, idf);
    const key = best.map((m) => m.id).sort().join(',');
    if (chosen.some((g) => g.id === key)) break;
    if (overlapPenalty(best) > 0) break; // nothing left that is different enough
    if (score >= MATCHING.MIN_SCORE && shared.length > 0) {
      chosen.push({ id: key, members: best, score, shared });
    }
    // Groups that fail the bar are not shown, and later (worse-or-equal) searches are skipped.
    else break;
  }

  chosen.sort((a, b) => b.score - a.score);
  return chosen.length ? { status: 'ok', groups: chosen } : { status: 'none' };
}