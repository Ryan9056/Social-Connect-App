import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { BackButton } from '@/components/ui/BackButton';
import { Card } from '@/components/ui/Card';
import { FormMessage } from '@/components/ui/FormMessage';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { HOME_HREF } from '@/constants/routes';
import { INTEREST_OPTIONS } from '@/features/onboarding/data/interestOptions';
import { fetchMemberProfile, type MemberProfile } from '@/features/profiles/api';
import { useOnboarding } from '@/providers/OnboardingProvider';

/** Another member's profile: username, bio, and their interests with the ones you share first. */
export default function MemberProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { interestIds } = useOnboarding();
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchMemberProfile(id).then((result) => {
      if (cancelled) return;
      if (result.ok) setProfile(result.data);
      else setError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const mine = new Set(INTEREST_OPTIONS.filter((o) => interestIds.includes(o.id)).map((o) => o.label));
  const common = profile?.interests.filter((i) => mine.has(i)) ?? [];
  const others = profile?.interests.filter((i) => !mine.has(i)) ?? [];

  return (
    <Screen>
      <View style={styles.stack}>
        <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace(HOME_HREF))} />

        {error ? <FormMessage>{error}</FormMessage> : null}
        {!profile && !error ? <ActivityIndicator color={Brand.red} style={styles.loading} /> : null}

        {profile ? (
          <>
            <View style={styles.header}>
              <Avatar name={profile.username} size={84} />
              <AppText variant="display" align="center">{profile.username}</AppText>
              {profile.bio ? <AppText align="center" color={Brand.textMuted}>{profile.bio}</AppText> : null}
            </View>

            {common.length > 0 ? (
              <Card style={styles.card}>
                <AppText variant="label">In common with you</AppText>
                <View style={styles.tags}>{common.map((t) => <Tag key={t} label={t} />)}</View>
              </Card>
            ) : null}

            <Card style={styles.card}>
              <AppText variant="label">{common.length > 0 ? 'Other interests' : 'Interests'}</AppText>
              {others.length > 0 ? (
                <View style={styles.tags}>{others.map((t) => <Tag key={t} label={t} />)}</View>
              ) : (
                <AppText color={Brand.textMuted}>
                  {common.length > 0 ? 'Nothing else yet.' : 'No interests added yet.'}
                </AppText>
              )}
            </Card>
          </>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  loading: { marginTop: 40 },
  header: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  card: { gap: 10 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});