import { Brand } from '@/constants/brand';

/** Where the 0-1 score range starts/ends on the signal bars. */
const LOW = 0.25;
const HIGH = 0.8;
export const BAR_COUNT = 5;

const RED = [193, 0, 31];
const AMBER = [224, 160, 32];
const GREEN = [47, 138, 74];

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

/** 0-1 position of a score between "weak" and "strong". */
export function scoreLevel(score: number) {
  return Math.min(1, Math.max(0, (score - LOW) / (HIGH - LOW)));
}

/** Red → amber → green as the level rises. */
export function scoreColor(score: number) {
  const t = scoreLevel(score);
  return t < 0.5 ? mix(RED, AMBER, t / 0.5) : mix(AMBER, GREEN, (t - 0.5) / 0.5);
}

/** How many of the bars are filled (at least 1). */
export function filledBars(score: number) {
  return Math.max(1, Math.ceil(scoreLevel(score) * BAR_COUNT));
}

export const unfilledBarColor = Brand.track;