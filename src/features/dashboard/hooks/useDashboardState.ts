import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchCurrentGroup } from '@/features/dashboard/api';
import type { DashboardState, GroupInfo } from '@/features/dashboard/types';
import { fetchGroupRequests } from '@/features/groups/api';
import type { GroupRequest } from '@/features/groups/types';
import { INTEREST_OPTIONS } from '@/features/onboarding/data/interestOptions';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

/** While the dashboard is on screen it re-checks the database this often (new requests, acceptances). */
const POLL_MS = 8000;

/**
 * Single source of dashboard data, all from the database:
 *  - name: the saved profile
 *  - interests: the saved interests (loaded at login, updated when edited)
 *  - group: the person's current group (forming or active)
 *  - requests: group invitations waiting for an answer
 * The group and requests are re-read when the tab is shown and every few seconds while it stays open.
 */
export function useDashboardState(): DashboardState {
  const { user } = useAuth();
  const { saved } = useProfile();
  const { interestIds } = useOnboarding();
  const userId = user?.id;

  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [requests, setRequests] = useState<GroupRequest[]>([]);
  const alive = useRef(true);

  const load = useCallback(async () => {
    if (!userId) return;
    const [g, r] = await Promise.all([fetchCurrentGroup(), fetchGroupRequests()]);
    if (!alive.current) return;
    if (g.ok) setGroup(g.data);
    if (r.ok) setRequests(r.data);
  }, [userId]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      const timer = setInterval(load, POLL_MS);
      return () => clearInterval(timer);
    }, [load]),
  );

  return {
    firstName: saved?.values.firstName ?? '',
    interests: INTEREST_OPTIONS.filter((o) => interestIds.includes(o.id)).map((o) => o.label),
    group,
    requests,
    refresh: load,
    progressStep: group?.status === 'active' ? 1 : 0,
  };
}