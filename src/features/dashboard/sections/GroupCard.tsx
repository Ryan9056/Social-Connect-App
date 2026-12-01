import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvatarStack } from '@/components/ui/AvatarStack';
import { DarkCard } from '@/components/ui/DarkCard';
import { Tag } from '@/components/ui/Tag';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function GroupCard({ state }: SectionProps) {
  const group = state.group;
  if (!group) return null;
  const accepted = group.members.filter((m) => m.status === 'accepted');
  const waiting = group.members.length - accepted.length;
  const forming = group.status === 'forming';
  return (
    <DarkCard>
      <View style={styles.text}>
        <AppText variant="caption" color="rgba(255,255,255,0.65)" style={styles.eyebrow}>{forming ? 'WAITING FOR MEMBERS' : 'YOUR GROUP'}</AppText>
        <AppText variant="heading" color="#FFFFFF" style={styles.title}>{group.name}</AppText>
        {forming ? (
          <AppText color="rgba(255,255,255,0.75)">
            {accepted.length} of {group.members.length} have accepted. If anyone declines, the group is disbanded.
          </AppText>
        ) : null}
      </View>
      {group.tags.length > 0 ? (
        <View style={styles.tags}>
          {group.tags.map((t) => <Tag key={t} label={t} tone="dark" />)}
        </View>
      ) : null}
      <AvatarStack members={accepted} placeholders={waiting} />
      <View style={styles.stats}>
        {group.avgMatch !== null ? <Stat value={`${group.avgMatch}%`} label="Match" /> : null}
        <Stat value={forming ? `${accepted.length}/${group.members.length}` : String(group.members.length)} label={forming ? 'Accepted' : 'Members'} />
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