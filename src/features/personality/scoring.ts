import type { BigFive, TraitKey } from '@/features/personality/types';

/**
 * Score the 10-item TIPI (Gosling et al., 2003). `answers` is 10 numbers, each 1-7,
 * in TIPI item order. Reverse-scored items: 2, 4, 6, 8, 10 (recode = 8 - x).
 * Each trait = mean of two items. Returns 1-7 per trait.
 * Same function as the matching core's `scoreTipi`; the matching code can import this one later.
 */
export function scoreTipi(answers: number[]): BigFive {
  if (answers.length !== 10 || answers.some((a) => a < 1 || a > 7)) {
    throw new Error('TIPI needs 10 answers, each 1-7');
  }
  const a = (n: number) => answers[n - 1];
  const r = (n: number) => 8 - answers[n - 1];
  return {
    extraversion: (a(1) + r(6)) / 2,
    agreeableness: (r(2) + a(7)) / 2,
    conscientiousness: (a(3) + r(8)) / 2,
    emotionalStability: (r(4) + a(9)) / 2,
    openness: (a(5) + r(10)) / 2,
  };
}

export const TRAIT_KEYS: readonly TraitKey[] = [
  'extraversion',
  'agreeableness',
  'conscientiousness',
  'emotionalStability',
  'openness',
];