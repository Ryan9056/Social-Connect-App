import { useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { TextLink } from '@/components/ui/TextLink';
import { Brand } from '@/constants/brand';
import { useAuth } from '@/providers/AuthProvider';

/** How often to look for the confirmation while the page is open (also checks when the app returns to the foreground). */
const POLL_MS = 12000;

/**
 * Shown after sign-up when Supabase requires the email to be confirmed.
 * It watches for the confirmation and, once found, offers a button to the profile page.
 * This route sits outside the sign-in guards on purpose: the person is logged in by the time
 * the email is confirmed, but should still see this page until they press the button.
 */
export default function ConfirmEmailScreen() {
  const router = useRouter();
  const { pendingEmail, checkEmailConfirmed, resendConfirmation, clearPendingSignUp } = useAuth();

  const [confirmed, setConfirmed] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'error' | 'info'; text: string }>();
  const [resending, setResending] = useState(false);
  const checking = useRef(false);

  const check = useCallback(async () => {
    if (checking.current) return;
    checking.current = true;
    const result = await checkEmailConfirmed();
    checking.current = false;

    if (result.status === 'confirmed') {
      setConfirmed(true);
      setNotice(undefined);
    } else if (result.status === 'error') {
      setNotice({ kind: 'error', text: result.message });
    } else {
      setNotice((prev) => (prev?.kind === 'error' ? undefined : prev));
    }
  }, [checkEmailConfirmed]);

  useEffect(() => {
    if (confirmed || !pendingEmail) return;
    check();
    const timer = setInterval(check, POLL_MS);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [confirmed, pendingEmail, check]);

  const handleResend = async () => {
    setResending(true);
    const result = await resendConfirmation();
    setResending(false);
    setNotice(
      result.ok
        ? { kind: 'info', text: 'Sent. Check your inbox (and spam) for a new link.' }
        : { kind: 'error', text: result.message },
    );
  };

  const goToLogin = () => {
    clearPendingSignUp();
    router.replace('/login' as Href);
  };

  const useDifferentEmail = () => {
    clearPendingSignUp();
    router.replace('/sign-up' as Href);
  };

  // Opened without a sign-up in progress (for example after a page refresh on web).
  if (!pendingEmail && !confirmed) {
    return (
      <Screen centered>
        <View style={styles.block}>
          <AppText variant="display">Nothing to confirm</AppText>
          <AppText color={Brand.textMuted}>
            If you already confirmed your email, log in to continue.
          </AppText>
          <Button label="Go to log in" onPress={goToLogin} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen centered>
      <View style={styles.block}>
        <AppText variant="display">{confirmed ? 'Email confirmed' : 'Check your email'}</AppText>

        {confirmed ? (
          <>
            <AppText color={Brand.textMuted}>You're all set. Next, create your profile.</AppText>
            <Button label="Create your profile" onPress={() => router.replace('/' as Href)} />
          </>
        ) : (
          <>
            <AppText color={Brand.textMuted}>
              We sent a confirmation link to {pendingEmail}. Open it, then come back here. This page
              updates on its own.
            </AppText>

            <View style={styles.waiting}>
              <ActivityIndicator color={Brand.red} />
              <AppText variant="label" color={Brand.textMuted}>
                Waiting for confirmation…
              </AppText>
            </View>

            {notice ? <FormMessage kind={notice.kind}>{notice.text}</FormMessage> : null}

            <Button label="Resend email" variant="secondary" onPress={handleResend} loading={resending} />
            <TextLink label="Use a different email" onPress={useDifferentEmail} />
            <TextLink prefix="Already confirmed?" label="Log in" onPress={goToLogin} />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: 14 },
  waiting: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
});