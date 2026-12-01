import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { fetchSavedInterestIds } from '@/features/interests/api';
import { HOUSING_OPTIONS, type Housing } from '@/features/onboarding/data/profileOptions';
import { fetchPersonality } from '@/features/personality/api';
import type { BigFive } from '@/features/personality/types';
import { EMPTY_PROFILE, PROFILE_FIELDS, type ProfileField, type ProfileValues } from '@/features/profile/types';
import { useAuth } from '@/providers/AuthProvider';
import { useProfile } from '@/providers/ProfileProvider';

/**
 * Holds the answers collected during onboarding so selections survive navigating back and forth.
 * Profile fields are pre-filled from the database when the user already saved some of them,
 * and everything resets when a different user signs in.
 */
type OnboardingState = {
  profile: ProfileValues;
  housing: Housing; // UI-only for now
  interestIds: string[]; // chip ids from every interest category
  answers: Record<string, number>; // quick-question id -> 1..7
  /** Calculated from the answers (or loaded from the database). null until known. */
  personality: BigFive | null;
};

type OnboardingContextValue = OnboardingState & {
  setProfileField: (field: ProfileField, value: string) => void;
  setHousing: (v: Housing) => void;
  toggleInterest: (id: string) => void;
  setInterestIds: (ids: string[]) => void;
  setAnswer: (questionId: string, value: number) => void;
  setPersonality: (scores: BigFive) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

const initialState = (): OnboardingState => ({
  profile: { ...EMPTY_PROFILE, major: 'Undecided' },
  housing: HOUSING_OPTIONS[0].value,
  interestIds: [],
  answers: {},
  personality: null,
});

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { saved } = useProfile();
  const userId = user?.id ?? null;

  const [state, setState] = useState<OnboardingState>(initialState);
  const hydrated = useRef(false);
  const extrasFor = useRef<string | null>(null);

  // New user (or signed out): start from a clean slate.
  useEffect(() => {
    hydrated.current = false;
    extrasFor.current = null;
    setState(initialState());
  }, [userId]);

  // Pre-fill the profile form once, from whatever is already stored in the database.
  useEffect(() => {
    if (!saved || hydrated.current) return;
    hydrated.current = true;
    setState((s) => {
      const profile = { ...s.profile };
      for (const field of PROFILE_FIELDS) {
        if (saved.values[field].trim()) profile[field] = saved.values[field];
      }
      return { ...s, profile };
    });
  }, [saved]);

  // Load previously saved interests and personality scores once, so returning users see them.
  useEffect(() => {
    if (!userId || !saved || extrasFor.current === userId) return;
    extrasFor.current = userId;
    Promise.all([fetchSavedInterestIds(userId), fetchPersonality(userId)]).then(([interests, personality]) => {
      if (extrasFor.current !== userId) return; // a different user signed in meanwhile
      setState((s) => ({
        ...s,
        interestIds: s.interestIds.length > 0 || !interests.ok ? s.interestIds : interests.data,
        personality: s.personality ?? (personality.ok ? personality.data : null),
      }));
    });
  }, [userId, saved]);

  const setProfileField = useCallback(
    (field: ProfileField, value: string) =>
      setState((s) => ({ ...s, profile: { ...s.profile, [field]: value } })),
    [],
  );
  const setHousing = useCallback((housing: Housing) => setState((s) => ({ ...s, housing })), []);
  const toggleInterest = useCallback(
    (id: string) => setState((s) => ({ ...s, interestIds: toggle(s.interestIds, id) })),
    [],
  );
  const setInterestIds = useCallback((ids: string[]) => setState((s) => ({ ...s, interestIds: ids })), []);
  const setAnswer = useCallback(
    (questionId: string, value: number) =>
      setState((s) => ({ ...s, answers: { ...s.answers, [questionId]: value } })),
    [],
  );

  const setPersonality = useCallback(
    (personality: BigFive) => setState((s) => ({ ...s, personality })),
    [],
  );

  const value = useMemo(
    () => ({ ...state, setProfileField, setHousing, toggleInterest, setInterestIds, setAnswer, setPersonality }),
    [state, setProfileField, setHousing, toggleInterest, setInterestIds, setAnswer, setPersonality],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside <OnboardingProvider>');
  return ctx;
}