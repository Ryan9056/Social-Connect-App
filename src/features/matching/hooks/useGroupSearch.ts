import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchMatchingPool } from '@/features/matching/api';
import { MATCHING } from '@/features/matching/config';
import { suggestGroups } from '@/features/matching/matching';
import type { SuggestedGroup } from '@/features/matching/types';
import { useAuth } from '@/providers/AuthProvider';

export type GroupSearchState =
  | { status: 'searching' }
  | { status: 'results'; groups: SuggestedGroup[]; meId: string }
  | { status: 'none' } // too few users, or no group good enough
  | { status: 'error'; message: string };

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Loads the pool, runs the matching, and holds the "searching" state for at least
 * MIN_SEARCH_MS so the animation is seen. `retry` runs it again.
 */
export function useGroupSearch() {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<GroupSearchState>({ status: 'searching' });
  const runId = useRef(0);

  const run = useCallback(async () => {
    if (!userId) return;
    const id = ++runId.current;
    setState({ status: 'searching' });

    const [pool] = await Promise.all([fetchMatchingPool(userId), wait(MATCHING.MIN_SEARCH_MS)]);
    if (id !== runId.current) return; // a newer run (or unmount) replaced this one

    if (!pool.ok) return setState({ status: 'error', message: pool.message });
    if (!pool.data.me) return setState({ status: 'none' });

    const result = suggestGroups(pool.data.me, pool.data.pool);
    setState(
      result.status === 'ok'
        ? { status: 'results', groups: result.groups, meId: pool.data.me.id }
        : { status: 'none' },
    );
  }, [userId]);

  useEffect(() => {
    run();
    return () => {
      runId.current++;
    };
  }, [run]);

  return { state, retry: run };
}