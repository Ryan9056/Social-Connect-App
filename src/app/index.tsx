import { Redirect, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Brand } from '@/constants/brand';
import { HOME_HREF } from '@/constants/routes';
import { useAuth } from '@/providers/AuthProvider';
import { useProfile } from '@/providers/ProfileProvider';

/**
 * App entry and the single place that decides where to send the user:
 *  - not logged in                         -> login
 *  - logged in, profile fields missing     -> profile page (fix what's missing)
 *  - fewer than 3 interests saved          -> interests page
 *  - no personality scores saved           -> quick questions page
 *  - everything saved                      -> dashboard (home tab)
 * It runs on every app start and every login, so the database is checked each time.
 */
export default function Index() {
  const { session, initializing, signOut } = useAuth();
  const { status, setupGap, errorMessage, reload } = useProfile();

  if (initializing) return <LoadingScreen />;
  if (!session) return <Redirect href={'/login' as Href} />;
  if (status === 'loading') return <LoadingScreen />;

  if (status === 'error') {
    return (
      <View style={styles.error}>
        <AppText variant="heading" align="center">
          Couldn't load your profile
        </AppText>
        <AppText align="center" color={Brand.textMuted}>
          {errorMessage}
        </AppText>
        <Button label="Try again" onPress={reload} style={styles.button} />
        <Button label="Log out" variant="secondary" onPress={signOut} style={styles.button} />
      </View>
    );
  }

  // `?fix=1` tells the page it was opened because something is missing, not as part of first-time setup.
  const target: Record<NonNullable<typeof setupGap>, Href> = {
    profile: '/onboarding/profile' as Href,
    interests: '/onboarding/interests?fix=1' as Href,
    personality: '/onboarding/quick-questions?fix=1' as Href,
  };
  return <Redirect href={setupGap ? target[setupGap] : HOME_HREF} />;
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: Brand.background,
  },
  button: { alignSelf: 'stretch' },
});