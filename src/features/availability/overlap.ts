import { DAY_COUNT, HOUR_COUNT, SLOT_COUNT, slotIndex, type Slots } from '@/features/availability/slots';

/** For each hour, how many people are free. */
export function overlapCounts(everyone: Slots[]): number[] {
  const counts = Array<number>(SLOT_COUNT).fill(0);
  for (const slots of everyone) slots.forEach((on, i) => on && counts[i]++);
  return counts;
}

export type BestWindow = {
  day: number;
  startRow: number;
  /** Hours long (2 when a two-hour stretch works for someone, else 1). */
  span: number;
  /** People free for the whole window. */
  free: number;
  /** Cell indexes inside the window (for the outline). */
  indexes: number[];
};

/**
 * The best stretch to meet: the window where the most people are free for the WHOLE time.
 * Two hours is preferred; a one-hour window is used only when no two-hour stretch works for anyone.
 * Ties go to the window with more total free-hours, then the earliest day/time.
 */
export function bestWindow(counts: number[]): BestWindow | null {
  for (const span of [2, 1]) {
    let best: (BestWindow & { sum: number }) | null = null;
    for (let day = 0; day < DAY_COUNT; day++) {
      for (let row = 0; row + span <= HOUR_COUNT; row++) {
        const indexes = Array.from({ length: span }, (_, k) => slotIndex(day, row + k));
        const free = Math.min(...indexes.map((i) => counts[i]));
        if (free === 0) continue;
        const sum = indexes.reduce((a, i) => a + counts[i], 0);
        if (!best || free > best.free || (free === best.free && sum > best.sum)) {
          best = { day, startRow: row, span, free, indexes, sum };
        }
      }
    }
    if (best) {
      const { sum: _sum, ...rest } = best;
      return rest;
    }
  }
  return null;
}