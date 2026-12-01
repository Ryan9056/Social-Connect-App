import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Brand } from '@/constants/brand';
import { HOME_HREF } from '@/constants/routes';
import { SearchingAnimation } from '@/features/matching/components/SearchingAnimation';
import { SuggestedGroupCard } from '@/features/matching/components/SuggestedGroupCard';
import { useGroupSearch } from '@/features/matching/hooks/useGroupSearch';
import { useAuth } from '@/providers/AuthProvider';
import { useProfile } from '@/providers/ProfileProvider';

/** Runs the matching, plays the searching animation, then lists the suggested groups. */
export default function FindingGroupScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { saved } = useProfile();
  const { state, retry } = useGroupSearch();

  const first = saved?.values.firstName ?? '';
  const last = saved?.values.lastName ?? '';
  const initials = `${first} ${last}`.trim() || saved?.values.username || '?';
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(HOME_HREF));
  const back = <BackButton onPress={goBack} />;

  if (state.status === 'searching') {
    return (
      <Screen centered scroll={false}>
        <View style={{ position: 'absolute', top: 12, left: 20 }}>{back}</View>
        <SearchingAnimation initials={initials} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        {back}
        {state.status === 'results' ? (
          <>
            <View style={{ gap: 4 }}>
              <AppText variant="display">Your top matches</AppText>
              <AppText color={Brand.textMuted}>
                Groups that fit your interests and personality, best match first.
              </AppText>
            </View>
            {state.groups.map((group, i) => (
              <SuggestedGroupCard key={group.id} group={group} rank={i + 1} meId={state.meId} />
            ))}
          </>
        ) : state.status === 'none' ? (
          <EmptyState
            glyph="🔍"
            title="No group found yet"
            message="We couldn't find a group at this time. More people are joining all the time, so check back soon."
            actionLabel="Back to dashboard"
            onActionPress={goBack}
          />
        ) : (
          <EmptyState
            glyph="⚠️"
            title="Something went wrong"
            message={state.message}
            actionLabel="Try again"
            onActionPress={retry}
          />
        )}
        {state.status === 'none' || state.status === 'error' ? (
          <Button label="Log out" variant="secondary" onPress={signOut} />
        ) : null}
      </View>
    </Screen>
  );
}