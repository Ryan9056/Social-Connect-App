import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvatarStack } from '@/components/ui/AvatarStack';
import { DarkCard } from '@/components/ui/DarkCard';
import { Tag } from '@/components/ui/Tag';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function GroupCard({ state }: SectionProps) {
  const group = state.group;
  if (!group) return null;
  return (
    <DarkCard>
      <View style={styles.text}>
        <AppText variant="caption" color="rgba(255,255,255,0.65)" style={styles.eyebrow}>YOUR GROUP</AppText>
        <AppText variant="heading" color="#FFFFFF" style={styles.title}>{group.name}</AppText>
      </View>
      {group.tags.length > 0 ? (
        <View style={styles.tags}>
          {group.tags.map((t) => <Tag key={t} label={t} tone="dark" />)}
        </View>
      ) : null}
      <AvatarStack members={group.members} />
      <View style={styles.stats}>
        {group.avgMatch !== null ? <Stat value={`${group.avgMatch}%`} label="Match" /> : null}
        <Stat value={String(group.members.length)} label="Members" />
      </View>
    </DarkCard>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="label" color="#FFFFFF">{value}</AppText>
      <AppText variant="caption" color="rgba(255,255,255,0.65)">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { gap: 6, paddingRight: 56 },
  eyebrow: { fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 22, lineHeight: 26 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  stats: { flexDirection: 'row', gap: 24 },
  stat: { gap: 2 },
});