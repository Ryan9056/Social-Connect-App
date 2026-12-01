/**
 * The weekly grid: 7 days (Mon..Sun) x 13 hours (9am..9pm). One boolean per hour.
 * Stored in the database as one text string of 0/1 characters (91 long): character number = day * 13 + hour row.
 */
export const DAY_COUNT = 7;
export const HOUR_COUNT = 13;
export const FIRST_HOUR = 9;
export const SLOT_COUNT = DAY_COUNT * HOUR_COUNT;

export const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export type Slots = boolean[];

export const emptySlots = (): Slots => Array<boolean>(SLOT_COUNT).fill(false);
export const slotIndex = (day: number, row: number) => day * HOUR_COUNT + row;
export const dayOf = (index: number) => Math.floor(index / HOUR_COUNT);
export const rowOf = (index: number) => index % HOUR_COUNT;

export const encodeSlots = (slots: Slots) => slots.map((s) => (s ? '1' : '0')).join('');

/** Reads the database string. Anything missing or malformed counts as "no times chosen". */
export function decodeSlots(text: string | null | undefined): Slots {
  if (!text || !/^[01]+$/.test(text) || text.length !== SLOT_COUNT) return emptySlots();
  return [...text].map((c) => c === '1');
}

export const hasAny = (slots: Slots) => slots.some(Boolean);
export const countSelected = (slots: Slots) => slots.filter(Boolean).length;

/** 24h clock hour for a grid row (row 0 = 9am). */
export const hourOfRow = (row: number) => FIRST_HOUR + row;

/** "9a", "12p", "9p" for the row labels down the side. */
export function rowLabel(row: number): string {
  const h = hourOfRow(row);
  const suffix = h >= 12 ? 'p' : 'a';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${suffix}`;
}

const to12 = (h: number) => (h % 12 === 0 ? 12 : h % 12);

/** "6–8 PM" or "11 AM–1 PM" for a window starting at `startRow` and lasting `span` hours. */
export function formatWindow(startRow: number, span: number): string {
  const start = hourOfRow(startRow);
  const end = start + span;
  const sp = start >= 12 ? 'PM' : 'AM';
  const ep = end >= 12 && end < 24 ? 'PM' : 'AM';
  return sp === ep ? `${to12(start)}–${to12(end)} ${ep}` : `${to12(start)} ${sp}–${to12(end)} ${ep}`;
}