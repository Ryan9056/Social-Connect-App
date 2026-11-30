import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Brand } from '@/constants/brand';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Stub for the real matching screens, which come next.
 * Logged-in users whose profile is complete land here straight after login.
 */
export default function FindingGroupScreen() {
  const { user, signOut } = useAuth();

  return (
    <Screen centered>
      <AppText variant="heading" align="center">
        Finding your group
      </AppText>
      <AppText align="center" color={Brand.textMuted}>
        Coming next.
      </AppText>
      <AppText variant="caption" align="center" color={Brand.textMuted} style={{ marginTop: 12 }}>
        Signed in as {user?.email}
      </AppText>
      <Button label="Log out" variant="secondary" onPress={signOut} style={{ marginTop: 16 }} />
    </Screen>
  );
}