import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchGroupAvailability } from '@/features/availability/api';
import { fetchCurrentGroup } from '@/features/dashboard/api';
import type { DashboardState, GroupInfo } from '@/features/dashboard/types';
import { fetchGroupRequests } from '@/features/groups/api';
import type { GroupRequest } from '@/features/groups/types';
import { fetchCurrentMeetup } from '@/features/meetups/api';
import type { Meetup } from '@/features/meetups/types';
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
 *  - progressStep: moves to Plan once every member of the active group has saved their availability
 * The group and requests are re-read when the tab is shown and every few seconds while it stays open.
 */
export function useDashboardState(): DashboardState {
  const { user } = useAuth();
  const { saved } = useProfile();
  const { interestIds } = useOnboarding();
  const userId = user?.id;

  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [requests, setRequests] = useState<GroupRequest[]>([]);
  /** True once every member of the active group has picked their availability. */
  const [everyoneAdded, setEveryoneAdded] = useState(false);
  const [meetup, setMeetup] = useState<Meetup | null>(null);
  const alive = useRef(true);

  const load = useCallback(async () => {
    if (!userId) return;
    const [g, r] = await Promise.all([fetchCurrentGroup(), fetchGroupRequests()]);
    if (!alive.current) return;
    if (g.ok) setGroup(g.data);
    if (r.ok) setRequests(r.data);

    // Availability only matters once the group is active; check whether everyone has added theirs.
    if (g.ok && g.data?.status === 'active') {
      const a = await fetchGroupAvailability(g.data.id);
      if (!alive.current) return;
      if (a.ok) setEveryoneAdded(a.data.length > 0 && a.data.every((m) => m.added));
      const m = await fetchCurrentMeetup();
      if (!alive.current) return;
      if (m.ok) setMeetup(m.data);
    } else if (g.ok) {
      setEveryoneAdded(false);
      setMeetup(null);
    }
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
    meetup,
    // 0 = Match, 1 = Availability (once matched), 2 = Plan (everyone added availability, or a meetup is suggested),
    // 3 = Meet up (the meetup is confirmed).
    progressStep:
      group?.status === 'active' ? (meetup?.status === 'confirmed' ? 3 : everyoneAdded || meetup ? 2 : 1) : 0,
  };
}