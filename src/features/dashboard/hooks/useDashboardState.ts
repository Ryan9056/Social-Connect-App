import {
    MOCK_FIRST_NAME,
    MOCK_GROUP,
    MOCK_HAS_GROUP,
    MOCK_INTERESTS,
} from '@/features/dashboard/mock/mockDashboard';
import type { DashboardState } from '@/features/dashboard/types';
import { INTEREST_OPTIONS } from '@/features/onboarding/data/interestOptions';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

/**
 * Single source of dashboard data. Today: real name + picked interests, mock group.
 * When the database is wired up, only this hook changes; sections keep reading DashboardState.
 */
export function useDashboardState(): DashboardState {
  const { saved } = useProfile();
  const state = useOnboarding();

  const picked = INTEREST_OPTIONS.filter((o) => state.interestIds.includes(o.id)).map((o) => o.label);

  return {
    firstName: saved?.values.firstName || state.profile.firstName || MOCK_FIRST_NAME,
    interests: picked.length > 0 ? picked : MOCK_INTERESTS,
    group: MOCK_HAS_GROUP ? MOCK_GROUP : null,
    progressStep: MOCK_HAS_GROUP ? 1 : 0,
  };
}