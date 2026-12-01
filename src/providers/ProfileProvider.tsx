import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { fetchSavedInterestIds } from '@/features/interests/api';
import { MIN_INTERESTS } from '@/features/onboarding/data/interestOptions';
import { fetchPersonality } from '@/features/personality/api';
import { fetchSavedProfile, saveProfile, type ApiResult } from '@/features/profile/api';
import type { ProfileField, ProfileValues, SavedProfile } from '@/features/profile/types';
import { missingFields } from '@/features/profile/validation';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Loads the signed-in user's saved profile from Supabase every time a session starts,
 * and works out which required fields are still missing.
 */
type Extras = { interestCount: number; hasPersonality: boolean };
type LoadResult = { userId: string; result: ApiResult<SavedProfile>; extras: Extras };
const NO_EXTRAS: Extras = { interestCount: 0, hasPersonality: false };

/** What still has to be filled in, in the order the app asks for it. */
export type SetupGap = 'profile' | 'interests' | 'personality' | null;

type ProfileContextValue = {
  /** 'loading' while the database check runs; 'error' if it could not be read. */
  status: 'signed-out' | 'loading' | 'ready' | 'error';
  errorMessage: string | null;
  saved: SavedProfile | null;
  missing: ProfileField[];
  /** True once every required field is stored in the database. */
  isComplete: boolean;
  /** True when nothing has been saved for this account yet (first time through). */
  isNewAccount: boolean;
  /** The first thing still missing from the person's setup (null = all done). */
  setupGap: SetupGap;
  /** Interests saved so far (the app asks for at least MIN_INTERESTS). */
  interestCount: number;
  /** Call after interests / personality scores are saved so routing stays current. */
  markInterestsSaved: (count: number) => void;
  markPersonalitySaved: () => void;
  reload: () => void;
  save: (values: ProfileValues) => Promise<ApiResult<SavedProfile>>;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const email = user?.email ?? '';

  const [loaded, setLoaded] = useState<LoadResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) {
      setLoaded(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const result = await fetchSavedProfile(userId);
      let extras = NO_EXTRAS;
      let final = result;
      if (result.ok) {
        const [interests, personality] = await Promise.all([
          fetchSavedInterestIds(userId),
          fetchPersonality(userId),
        ]);
        if (!interests.ok) final = { ok: false, message: `Couldn't load your interests: ${interests.message}` };
        else if (!personality.ok) final = { ok: false, message: `Couldn't load your personality results: ${personality.message}` };
        else extras = { interestCount: interests.data.length, hasPersonality: personality.data !== null };
      }
      if (!cancelled) setLoaded({ userId, result: final, extras });
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  // Ignore results that belong to a previous user.
  const current = loaded && loaded.userId === userId ? loaded.result : null;

  const status: ProfileContextValue['status'] = !userId
    ? 'signed-out'
    : !current
      ? 'loading'
      : current.ok
        ? 'ready'
        : 'error';

  const extras = loaded && loaded.userId === userId ? loaded.extras : NO_EXTRAS;
  const saved = current?.ok ? current.data : null;
  const missing = useMemo(() => (saved ? missingFields(saved.values) : []), [saved]);

  const reload = useCallback(() => {
    setLoaded(null);
    setAttempt((n) => n + 1);
  }, []);

  const patchExtras = useCallback(
    (patch: Partial<Extras>) =>
      setLoaded((prev) => (prev ? { ...prev, extras: { ...prev.extras, ...patch } } : prev)),
    [],
  );
  const markInterestsSaved = useCallback((count: number) => patchExtras({ interestCount: count }), [patchExtras]);
  const markPersonalitySaved = useCallback(() => patchExtras({ hasPersonality: true }), [patchExtras]);

  const save = useCallback(
    async (values: ProfileValues): Promise<ApiResult<SavedProfile>> => {
      if (!userId || !email) return { ok: false, message: 'You are signed out. Log in again.' };
      const result = await saveProfile({ id: userId, email }, values, saved);
      if (result.ok) {
        setLoaded((prev) => ({
          userId,
          result,
          extras: prev && prev.userId === userId ? prev.extras : NO_EXTRAS,
        }));
      }
      return result;
    },
    [userId, email, saved],
  );

  const value = useMemo<ProfileContextValue>(
    () => ({
      status,
      errorMessage: current && !current.ok ? current.message : null,
      saved,
      missing,
      isComplete: status === 'ready' && missing.length === 0,
      isNewAccount: !saved?.hasPerson,
      setupGap:
        missing.length > 0
          ? 'profile'
          : extras.interestCount < MIN_INTERESTS
            ? 'interests'
            : !extras.hasPersonality
              ? 'personality'
              : null,
      interestCount: extras.interestCount,
      markInterestsSaved,
      markPersonalitySaved,
      reload,
      save,
    }),
    [status, current, saved, missing, extras, markInterestsSaved, markPersonalitySaved, reload, save],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside <ProfileProvider>');
  return ctx;
}