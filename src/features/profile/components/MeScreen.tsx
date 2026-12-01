import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/layout/TabScreen';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { EDIT_INTERESTS_HREF, EDIT_PROFILE_HREF } from '@/constants/routes';
import { INTEREST_OPTIONS } from '@/features/onboarding/data/interestOptions';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

/** Your profile, read from the database (profile fields via ProfileProvider, interests via OnboardingProvider). */
export function MeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { saved } = useProfile();
  const { interestIds } = useOnboarding();

  const v = saved?.values;
  const fullName = v ? `${v.firstName} ${v.lastName}`.trim() : '';
  const interests = INTEREST_OPTIONS.filter((o) => interestIds.includes(o.id)).map((o) => o.label);

  return (
    <TabScreen>
      <View style={styles.hero}>
        <Avatar name={fullName || '?'} size={84} />
        <AppText variant="heading" style={styles.name}>{fullName}</AppText>
        <AppText color={Brand.textMuted}>
          {v?.username ? `@${v.username}` : ''}
          {v?.username && v.major ? ' · ' : ''}
          {v?.major ?? ''}
        </AppText>
      </View>

      <View style={{ gap: 10 }}>
        <SectionLabel title="Interests" actionLabel="Edit" onActionPress={() => router.push(EDIT_INTERESTS_HREF)} />
        <Card style={styles.tags}>
          {interests.length > 0 ? (
            interests.map((t) => <Tag key={t} label={t} />)
          ) : (
            <AppText color={Brand.textMuted}>No interests yet. Tap Edit to add some.</AppText>
          )}
        </Card>
      </View>

      <View style={{ gap: 10 }}>
        <SectionLabel title="Account" />
        <Card style={styles.rows}>
          <ListRow label="Email" value={user?.email ?? ''} />
          <ListRow label="Phone" value={v?.phone ?? ''} />
          <ListRow label="Language" value={v?.language ?? ''} />
          <ListRow label="Gender" value={v?.gender ?? ''} />
          <ListRow label="Major" value={v?.major ?? ''} last />
        </Card>
      </View>

      <Button label="Edit profile" variant="secondary" onPress={() => router.push(EDIT_PROFILE_HREF)} />
      <Button label="Log out" onPress={signOut} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6 },
  name: { fontSize: 22, marginTop: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rows: { paddingVertical: 4 },
});