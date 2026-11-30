import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { fetchSavedProfile, saveProfile, type ApiResult } from '@/features/profile/api';
import type { ProfileField, ProfileValues, SavedProfile } from '@/features/profile/types';
import { missingFields } from '@/features/profile/validation';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Loads the signed-in user's saved profile from Supabase every time a session starts,
 * and works out which required fields are still missing.
 */
type LoadResult = { userId: string; result: ApiResult<SavedProfile> };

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
    fetchSavedProfile(userId).then((result) => {
      if (!cancelled) setLoaded({ userId, result });
    });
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

  const saved = current?.ok ? current.data : null;
  const missing = useMemo(() => (saved ? missingFields(saved.values) : []), [saved]);

  const reload = useCallback(() => {
    setLoaded(null);
    setAttempt((n) => n + 1);
  }, []);

  const save = useCallback(
    async (values: ProfileValues): Promise<ApiResult<SavedProfile>> => {
      if (!userId || !email) return { ok: false, message: 'You are signed out. Log in again.' };
      const result = await saveProfile({ id: userId, email }, values, saved);
      if (result.ok) setLoaded({ userId, result });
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
      reload,
      save,
    }),
    [status, current, saved, missing, reload, save],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside <ProfileProvider>');
  return ctx;
}