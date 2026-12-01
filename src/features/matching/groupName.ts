import type { SuggestedGroup } from '@/features/matching/types';

/** "Running + Soccer crew": built from the two most shared interests. */
export function groupName(group: SuggestedGroup): string {
  const top = group.shared.slice(0, 2).map((s) => s.name);
  return top.length ? `${top.join(' + ')} crew` : 'New group';
}