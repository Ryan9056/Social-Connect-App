import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { WebFrame } from '@/components/layout/WebFrame';
import { Brand } from '@/constants/brand';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { OnboardingProvider } from '@/providers/OnboardingProvider';
import { ProfileProvider } from '@/providers/ProfileProvider';

/**
 * Screens are split by sign-in state. A screen inside <Stack.Protected> can only be opened
 * while its guard is true, so logged-out users can't reach the app and logged-in users
 * can't land back on login. The index route decides where a signed-in user goes next.
 */
function Navigation() {
  const { session } = useAuth();
  const signedIn = !!session;

  return (
    <WebFrame>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Brand.background },
        }}>
        <Stack.Screen name="index" />
        {/* Not guarded: the person becomes logged in while this page is still showing. */}
        <Stack.Screen name="confirm-email" />

        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)/login" />
          <Stack.Screen name="(auth)/sign-up" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="finding-group" />
          <Stack.Screen name="edit-interests" />
          <Stack.Screen name="edit-profile" />
          <Stack.Screen name="member-profile" />
          <Stack.Screen name="chat-room" />
          <Stack.Screen name="activity-ideas" />
        </Stack.Protected>
      </Stack>
    </WebFrame>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <OnboardingProvider>
          <StatusBar style="dark" />
          <Navigation />
        </OnboardingProvider>
      </ProfileProvider>
    </AuthProvider>
  );
}