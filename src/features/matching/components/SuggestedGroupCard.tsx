import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { SignalBars } from '@/features/matching/components/SignalBars';
import { scoreColor } from '@/features/matching/scoreLevel';
import type { SuggestedGroup } from '@/features/matching/types';

const MEMBER_COLORS = ['#7A3FA0', '#1F6F6B', '#D98A1F', '#2F6FB5', '#B8456B'];

export function SuggestedGroupCard({
  group,
  rank,
  meId,
  onSelect,
}: {
  group: SuggestedGroup;
  rank: number;
  meId: string | undefined;
  onSelect?: () => void;
}) {
  const percent = Math.round(group.score * 100);
  const size = group.members.length;
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <View style={styles.titleBlock}>
          <AppText variant="label" color={Brand.textMuted}>
            {rank === 1 ? 'BEST MATCH' : `MATCH ${rank}`}
          </AppText>
          <AppText variant="heading">{size} people</AppText>
        </View>
        <View style={styles.score}>
          <SignalBars score={group.score} />
          <AppText variant="heading" color={scoreColor(group.score)}>{percent}%</AppText>
        </View>
      </View>

      <View style={styles.members}>
        {group.members.map((m, i) => (
          <View key={m.id} style={styles.member}>
            <Avatar name={m.name} size={36} color={m.id === meId ? Brand.red : MEMBER_COLORS[i % MEMBER_COLORS.length]} />
            <AppText variant="caption" color={Brand.textMuted} numberOfLines={1} style={styles.memberName}>
              {m.id === meId ? 'You' : m.name}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.sharedBlock}>
        <AppText variant="label">Shared interests</AppText>
        <View style={styles.tags}>
          {group.shared.slice(0, 4).map((s) => (
            <Tag key={s.name} label={`${s.name} · ${s.count} of ${size}`} />
          ))}
        </View>
      </View>

      <Button label="Select group" onPress={onSelect} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  titleBlock: { gap: 2 },
  score: { alignItems: 'flex-end', gap: 4 },
  members: { flexDirection: 'row', gap: 10 },
  member: { alignItems: 'center', gap: 4, width: 48 },
  memberName: { textAlign: 'center', width: 48 },
  sharedBlock: { gap: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});