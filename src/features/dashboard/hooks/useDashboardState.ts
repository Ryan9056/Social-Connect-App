import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { fetchCurrentGroup } from '@/features/dashboard/api';
import type { DashboardState, GroupInfo } from '@/features/dashboard/types';
import { INTEREST_OPTIONS } from '@/features/onboarding/data/interestOptions';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

/**
 * Single source of dashboard data, all from the database:
 *  - name: the saved profile
 *  - interests: the saved interests (loaded at login, updated when edited)
 *  - group: the person's current group, re-read every time a tab using this hook is shown
 * Sections only ever read DashboardState, so new data is added here.
 */
export function useDashboardState(): DashboardState {
  const { user } = useAuth();
  const { saved } = useProfile();
  const { interestIds } = useOnboarding();
  const userId = user?.id;

  const [group, setGroup] = useState<GroupInfo | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      fetchCurrentGroup(userId).then((result) => {
        if (!cancelled && result.ok) setGroup(result.data);
      });
      return () => {
        cancelled = true;
      };
    }, [userId]),
  );

  return {
    firstName: saved?.values.firstName ?? '',
    interests: INTEREST_OPTIONS.filter((o) => interestIds.includes(o.id)).map((o) => o.label),
    group,
    progressStep: group ? 1 : 0,
  };
}