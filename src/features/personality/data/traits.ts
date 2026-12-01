import type { TraitKey } from '@/features/personality/types';

/** Display info for each trait on the review page (and anywhere scores are shown later). */
export const TRAITS: readonly { key: TraitKey; label: string; low: string; high: string }[] = [
  { key: 'extraversion', label: 'Extraversion', low: 'Reserved', high: 'Outgoing' },
  { key: 'agreeableness', label: 'Agreeableness', low: 'Direct', high: 'Warm' },
  { key: 'conscientiousness', label: 'Conscientiousness', low: 'Flexible', high: 'Organized' },
  { key: 'emotionalStability', label: 'Emotional stability', low: 'Sensitive', high: 'Calm' },
  { key: 'openness', label: 'Openness', low: 'Traditional', high: 'Curious' },
];