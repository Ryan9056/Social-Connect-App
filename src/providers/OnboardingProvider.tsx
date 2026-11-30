import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { HOUSING_OPTIONS, type Housing } from '@/features/onboarding/data/profileOptions';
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
  academicIds: string[];
  interestIds: string[];
  answers: Record<string, number>; // quick-question id -> 1..N
};

type OnboardingContextValue = OnboardingState & {
  setProfileField: (field: ProfileField, value: string) => void;
  setHousing: (v: Housing) => void;
  toggleAcademic: (id: string) => void;
  toggleInterest: (id: string) => void;
  setAnswer: (questionId: string, value: number) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

const initialState = (): OnboardingState => ({
  profile: { ...EMPTY_PROFILE, major: 'Undecided' },
  housing: HOUSING_OPTIONS[0].value,
  academicIds: [],
  interestIds: [],
  answers: {},
});

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { saved } = useProfile();
  const userId = user?.id ?? null;

  const [state, setState] = useState<OnboardingState>(initialState);
  const hydrated = useRef(false);

  // New user (or signed out): start from a clean slate.
  useEffect(() => {
    hydrated.current = false;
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

  const setProfileField = useCallback(
    (field: ProfileField, value: string) =>
      setState((s) => ({ ...s, profile: { ...s.profile, [field]: value } })),
    [],
  );
  const setHousing = useCallback((housing: Housing) => setState((s) => ({ ...s, housing })), []);
  const toggleAcademic = useCallback(
    (id: string) => setState((s) => ({ ...s, academicIds: toggle(s.academicIds, id) })),
    [],
  );
  const toggleInterest = useCallback(
    (id: string) => setState((s) => ({ ...s, interestIds: toggle(s.interestIds, id) })),
    [],
  );
  const setAnswer = useCallback(
    (questionId: string, value: number) =>
      setState((s) => ({ ...s, answers: { ...s.answers, [questionId]: value } })),
    [],
  );

  const value = useMemo(
    () => ({ ...state, setProfileField, setHousing, toggleAcademic, toggleInterest, setAnswer }),
    [state, setProfileField, setHousing, toggleAcademic, toggleInterest, setAnswer],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside <OnboardingProvider>');
  return ctx;
}