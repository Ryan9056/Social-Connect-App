import type { ScaleQuestion } from '@/features/onboarding/types';

/**
 * The 10 TIPI items, in the official order. Order matters: scoreTipi reads answers by position
 * (items 2, 4, 6, 8 and 10 are reverse scored there). Do not reorder or reword casually.
 */
export const TIPI_ITEMS: readonly ScaleQuestion[] = [
  { id: 'tipi-1', text: 'Extraverted, enthusiastic' },
  { id: 'tipi-2', text: 'Critical, quarrelsome' },
  { id: 'tipi-3', text: 'Dependable, self-disciplined' },
  { id: 'tipi-4', text: 'Anxious, easily upset' },
  { id: 'tipi-5', text: 'Open to new experiences, complex' },
  { id: 'tipi-6', text: 'Reserved, quiet' },
  { id: 'tipi-7', text: 'Sympathetic, warm' },
  { id: 'tipi-8', text: 'Disorganized, careless' },
  { id: 'tipi-9', text: 'Calm, emotionally stable' },
  { id: 'tipi-10', text: 'Conventional, uncreative' },
];

export const TIPI_SCALE = {
  points: 7,
  minLabel: 'Disagree strongly',
  maxLabel: 'Agree strongly',
} as const;