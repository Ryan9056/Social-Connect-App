const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const time = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** Chat list time, like iMessage: "9:18 AM", "Yesterday", "Tuesday", "Nov 12". */
export function formatListTime(iso: string | null, now = new Date()): string {
  if (!iso) return '';
  const d = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(d)) / DAY);
  if (days <= 0) return time(d);
  if (days === 1) return 'Yesterday';
  if (days < 7) return d.toLocaleDateString([], { weekday: 'long' });
  return d.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  });
}

/** Centered divider inside a conversation: "Today 9:18 AM", "Yesterday 4:02 PM", "Tue 8:10 PM", "Nov 12, 3:15 PM". */
export function formatSeparator(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(d)) / DAY);
  if (days <= 0) return `Today ${time(d)}`;
  if (days === 1) return `Yesterday ${time(d)}`;
  if (days < 7) return `${d.toLocaleDateString([], { weekday: 'short' })} ${time(d)}`;
  return `${d.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  })}, ${time(d)}`;
}

/** A time divider appears when this much time passed since the previous message. */
export const SEPARATOR_GAP_MS = 60 * 60 * 1000;