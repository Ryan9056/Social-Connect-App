import { FIRST_HOUR, HOUR_COUNT, slotIndex } from '@/features/availability/slots';
import type { ActivityIdea } from '@/features/meetups/types';

export type Suggestion = {
  idea: ActivityIdea;
  score: number;
  /** 0 = Monday ... 6 = Sunday. */
  day: number;
  startMin: number;
  endMin: number;
  /** How many group members are free for the whole window. */
  free: number;
  total: number;
  /** Window picked only because nothing works for anyone yet. */
  noSharedTime: boolean;
  /** "Soccer · 3 of 5" style labels. */
  fitTags: string[];
};

const FIT_WEIGHT = 0.55;
const TIME_WEIGHT = 0.45;

type Window = { day: number; startHour: number; free: number; sum: number };

/** The day and whole-hour start where the most people are free for the idea's full length. */
function bestWindow(idea: ActivityIdea, counts: number[]): Window | null {
  const rowsNeeded = Math.ceil(idea.durationMinutes / 60);
  let best: Window | null = null;
  for (let day = 0; day < 7; day++) {
    for (let h = Math.max(idea.earliestHour, FIRST_HOUR); h * 60 + idea.durationMinutes <= idea.latestHour * 60; h++) {
      const firstRow = h - FIRST_HOUR;
      if (firstRow + rowsNeeded > HOUR_COUNT) break; // past the end of the grid (10 PM)
      let free = Infinity;
      let sum = 0;
      for (let k = 0; k < rowsNeeded; k++) {
        const c = counts[slotIndex(day, firstRow + k)];
        free = Math.min(free, c);
        sum += c;
      }
      if (!best || free > best.free || (free === best.free && sum > best.sum)) best = { day, startHour: h, free, sum };
    }
  }
  return best;
}

/**
 * Ranks ideas for a group. An idea scores higher when more members share its interests and when more of
 * them are free at the best time for it. `memberInterests` has one list of interest names per member and
 * `counts` is the group's overlap grid (people free per hour).
 */
export function recommend(ideas: ActivityIdea[], memberInterests: string[][], counts: number[]): Suggestion[] {
  const total = Math.max(memberInterests.length, 1);
  const out: Suggestion[] = [];

  for (const idea of ideas) {
    const shares = idea.interests
      .map((name) => ({ name, n: memberInterests.filter((m) => m.includes(name)).length }))
      .filter((s) => s.n > 0)
      .sort((a, b) => b.n - a.n);
    const fit = shares.length === 0 ? 0 : Math.min(1, shares[0].n / total + 0.4 * ((shares[1]?.n ?? 0) / total));

    const win = bestWindow(idea, counts);
    let day: number;
    let startHour: number;
    let free = 0;
    let noSharedTime = false;
    if (win && win.free > 0) {
      ({ day, startHour, free } = win);
    } else {
      // Nobody is free for this idea's whole length yet: propose Saturday so there's still something to say yes to.
      noSharedTime = true;
      day = 5;
      startHour = Math.max(idea.earliestHour, 10);
    }

    out.push({
      idea,
      score: FIT_WEIGHT * fit + TIME_WEIGHT * (free / total),
      day,
      startMin: startHour * 60,
      endMin: startHour * 60 + idea.durationMinutes,
      free,
      total,
      noSharedTime,
      fitTags: shares.map((s) => `${s.name} · ${s.n} of ${total}`),
    });
  }

  return out.sort((a, b) => b.score - a.score || a.idea.name.localeCompare(b.idea.name));
}