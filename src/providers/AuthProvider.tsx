import type { Session, User } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

export type AuthResult =
  | { ok: true; /** true when Supabase wants the email confirmed before the first login */ needsEmailConfirmation?: boolean }
  | { ok: false; message: string };

/** Result of asking "has the person confirmed their email yet?" */
export type ConfirmationStatus =
  | { status: 'confirmed' }
  | { status: 'pending' }
  | { status: 'error'; message: string };

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  /** True until the stored session (if any) has been read on app start. */
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  /** Email of a sign-up that is waiting for its confirmation link to be opened. */
  pendingEmail: string | null;
  /** Tries to log in with the pending sign-up's credentials; succeeds once the email is confirmed. */
  checkEmailConfirmed: () => Promise<ConfirmationStatus>;
  resendConfirmation: () => Promise<AuthResult>;
  /** Forget the pending sign-up (different email / go back to login). */
  clearPendingSignUp: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const NETWORK_MESSAGE = 'Could not reach the server. Check your connection and try again.';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  // Kept only in memory while the confirm-email page is open, never in context or storage.
  const pendingPassword = useRef<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setInitializing(false);
    });

    // Only set state in here; calling other Supabase methods inside this callback can deadlock.
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setInitializing(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      return error ? { ok: false, message: error.message } : { ok: true };
    } catch {
      return { ok: false, message: NETWORK_MESSAGE };
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) return { ok: false, message: error.message };
      // No session back means email confirmation is switched on in the Supabase project.
      const needsEmailConfirmation = !data.session;
      if (needsEmailConfirmation) {
        pendingPassword.current = password;
        setPendingEmail(email.trim());
      }
      return { ok: true, needsEmailConfirmation };
    } catch {
      return { ok: false, message: NETWORK_MESSAGE };
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const clearPendingSignUp = useCallback(() => {
    pendingPassword.current = null;
    setPendingEmail(null);
  }, []);

  const checkEmailConfirmed = useCallback(async (): Promise<ConfirmationStatus> => {
    const password = pendingPassword.current;
    if (!pendingEmail || !password) return { status: 'error', message: 'Nothing to confirm.' };
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: pendingEmail, password });
      if (!error) {
        // Logged in, which also means the email is confirmed. The session change is picked up above.
        clearPendingSignUp();
        return { status: 'confirmed' };
      }
      if (error.code === 'email_not_confirmed' || /not confirmed/i.test(error.message)) {
        return { status: 'pending' };
      }
      return { status: 'error', message: error.message };
    } catch {
      return { status: 'error', message: NETWORK_MESSAGE };
    }
  }, [pendingEmail, clearPendingSignUp]);

  const resendConfirmation = useCallback(async (): Promise<AuthResult> => {
    if (!pendingEmail) return { ok: false, message: 'Nothing to resend.' };
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: pendingEmail });
      return error ? { ok: false, message: error.message } : { ok: true };
    } catch {
      return { ok: false, message: NETWORK_MESSAGE };
    }
  }, [pendingEmail]);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      initializing,
      signIn,
      signUp,
      signOut,
      pendingEmail,
      checkEmailConfirmed,
      resendConfirmation,
      clearPendingSignUp,
    }),
    [session, initializing, signIn, signUp, signOut, pendingEmail, checkEmailConfirmed, resendConfirmation, clearPendingSignUp],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}