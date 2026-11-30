import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { Brand } from '@/constants/brand';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Stub for the real matching screens, which come next.
 * Reached from the dashboard's "Find my group" button.
 */
export default function FindingGroupScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  return (
    <Screen centered>
      {router.canGoBack() ? (
        <View style={{ position: 'absolute', top: 12, left: 20 }}>
          <BackButton onPress={() => router.back()} />
        </View>
      ) : null}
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