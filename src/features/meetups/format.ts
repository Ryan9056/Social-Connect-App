import { DAY_NAMES } from '@/features/availability/slots';
import type { Meetup, Place } from '@/features/meetups/types';

export const FULL_DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

export const toHHMM = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

const clock = (minutes: number) => {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { text: m === 0 ? `${h12}` : `${h12}:${String(m).padStart(2, '0')}`, period: h24 >= 12 ? 'PM' : 'AM' };
};

/** "6–8 PM", "6–7:30 PM" or "11 AM–1 PM". */
export function formatTimeRange(startMin: number, endMin: number): string {
  const a = clock(startMin);
  const b = clock(endMin);
  return a.period === b.period ? `${a.text}–${b.text} ${b.period}` : `${a.text} ${a.period}–${b.text} ${b.period}`;
}

/** "Thu · 6–8 PM" */
export const whenLabel = (day: number, startMin: number, endMin: number) =>
  `${DAY_NAMES[day]} · ${formatTimeRange(startMin, endMin)}`;

export const meetupWhen = (m: Pick<Meetup, 'day' | 'startTime' | 'endTime'>) =>
  whenLabel(m.day, toMinutes(m.startTime), toMinutes(m.endTime));

/** "1.5 hrs", "2 hrs", "1 hr", "45 min" */
export function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = minutes / 60;
  const text = Number.isInteger(hrs) ? String(hrs) : hrs.toFixed(1).replace(/\.0$/, '');
  return `${text} ${hrs === 1 ? 'hr' : 'hrs'}`;
}

export const costLabel = (cost: number) => (cost <= 0 ? 'Free' : `About $${Number.isInteger(cost) ? cost : cost.toFixed(2)}`);

/** "2820 Bearcat Way, Cincinnati" or just the name when there's no street address. */
export function addressLine(p: Place | null): string | null {
  if (!p) return null;
  const parts = [p.street, p.city].filter(Boolean);
  return parts.length ? parts.join(', ') : null;
}

const EMOJI: Record<string, string> = {
  Soccer: '⚽',
  'Pickup sports': '🏀',
  'Gym & lifting': '🏋️',
  Running: '🏃',
  Hiking: '🥾',
  Photography: '📷',
  Volunteering: '🤝',
  'Study groups': '📚',
  'Computer Science & IT': '💻',
  Engineering: '🛠️',
  'Coffee shops': '☕',
  Reading: '📖',
  Business: '💡',
  'Board games': '🎲',
  'Video games': '🎮',
  Anime: '📺',
  Cooking: '🍽️',
  Movies: '🎬',
  'Live music': '🎵',
  'Playing music': '🎸',
  'Art & drawing': '🎨',
};

/** Words in an idea's name that pick a more specific emoji than its interests can. */
const NAME_EMOJI: [RegExp, string][] = [
  [/soccer/i, '⚽'],
  [/basketball/i, '🏀'],
  [/workout/i, '🏋️'],
  [/run/i, '🏃'],
  [/walk|hike/i, '🥾'],
  [/photo/i, '📷'],
  [/clean/i, '🤝'],
  [/study/i, '📚'],
  [/hack/i, '💻'],
  [/coffee/i, '☕'],
  [/reading/i, '📖'],
  [/startup/i, '💡'],
  [/board game/i, '🎲'],
  [/gaming/i, '🎮'],
  [/anime/i, '📺'],
  [/dinner|food/i, '🍽️'],
  [/movie|film/i, '🎬'],
  [/concert/i, '🎵'],
  [/jam/i, '🎸'],
  [/sketch|draw/i, '🎨'],
];

/** One emoji for an idea or meetup: from its name first, then its interests. */
export function ideaEmoji(idea: { name: string; interests: string[] }): string {
  for (const [re, emoji] of NAME_EMOJI) if (re.test(idea.name)) return emoji;
  for (const i of idea.interests) if (EMOJI[i]) return EMOJI[i];
  return '📍';
}

export const meetupEmoji = (m: Pick<Meetup, 'name' | 'interests'>) => ideaEmoji(m);