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
import { MOCK_PROFILE as p } from '@/features/profile/mock/mockProfile';
import { useAuth } from '@/providers/AuthProvider';

/** Mock profile screen. Swap MOCK_PROFILE for real saved values later. */
export function MeScreen() {
  const { signOut } = useAuth();
  return (
    <TabScreen>
      <View style={styles.hero}>
        <Avatar name={`${p.firstName} ${p.lastName}`} size={84} />
        <AppText variant="heading" style={styles.name}>{p.firstName} {p.lastName}</AppText>
        <AppText color={Brand.textMuted}>@{p.username} · {p.major} · {p.housing}</AppText>
      </View>

      <View style={{ gap: 10 }}>
        <SectionLabel title="Interests" />
        <Card style={styles.tags}>{p.interests.map((t) => <Tag key={t} label={t} />)}</Card>
      </View>

      <View style={{ gap: 10 }}>
        <SectionLabel title="Account" />
        <Card style={styles.rows}>
          <ListRow label="Email" value={p.email} />
          <ListRow label="Phone" value={p.phone} />
          <ListRow label="Language" value={p.language} />
          <ListRow label="Gender" value={p.gender} />
          <ListRow label="Major" value={p.major} last />
        </Card>
      </View>

      {/* TODO: Edit profile will reopen the profile form once editing is supported. */}
      <Button label="Edit profile" variant="secondary" />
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