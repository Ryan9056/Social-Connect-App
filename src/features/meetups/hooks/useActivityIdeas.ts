import { useEffect, useMemo, useState } from 'react';

import { fetchGroupAvailability } from '@/features/availability/api';
import { overlapCounts } from '@/features/availability/overlap';
import { SLOT_COUNT } from '@/features/availability/slots';
import type { GroupInfo } from '@/features/dashboard/types';
import { fetchActivityIdeas, fetchMemberInterests } from '@/features/meetups/api';
import { recommend, type Suggestion } from '@/features/meetups/recommend';
import type { ActivityIdea } from '@/features/meetups/types';

/** Loads what the ideas page needs (ideas, who's free when, what members like) and ranks the ideas. */
export function useActivityIdeas(group: GroupInfo | null) {
  const [ideas, setIdeas] = useState<ActivityIdea[] | null>(null);
  const [counts, setCounts] = useState<number[]>(() => Array<number>(SLOT_COUNT).fill(0));
  const [interests, setInterests] = useState<string[][] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const groupId = group?.id;
  const memberIds = (group?.members ?? []).filter((m) => m.status === 'accepted').map((m) => m.id);
  const memberKey = memberIds.join(',');

  useEffect(() => {
    if (!groupId) return;
    let cancelled = false;
    (async () => {
      const [i, a, mi] = await Promise.all([
        fetchActivityIdeas(),
        fetchGroupAvailability(groupId),
        fetchMemberInterests(memberKey ? memberKey.split(',') : []),
      ]);
      if (cancelled) return;
      if (!i.ok) return setError(i.message);
      if (!mi.ok) return setError(mi.message);
      if (a.ok) setCounts(overlapCounts(a.data.map((m) => m.slots)));
      setIdeas(i.data);
      setInterests(mi.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [groupId, memberKey]);

  const suggestions = useMemo<Suggestion[]>(
    () => (ideas && interests ? recommend(ideas, interests, counts) : []),
    [ideas, interests, counts],
  );

  return { loading: !error && (!ideas || !interests), error, suggestions };
}