import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand, Radius } from '@/constants/brand';
import type { GroupMember } from '@/features/dashboard/types';

export function MemberRow({ member }: { member: GroupMember }) {
  return (
    <View style={styles.row}>
      <Avatar name={member.name} size={40} color={member.color} />
      <View style={styles.middle}>
        <AppText variant="label">{member.name}</AppText>
        {member.match !== undefined ? (
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${member.match}%` }]} />
          </View>
        ) : null}
      </View>
      {member.match !== undefined ? (
        <AppText variant="label" color={Brand.red}>{member.match}%</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  middle: { flex: 1, gap: 6 },
  track: { height: 6, borderRadius: Radius.pill, backgroundColor: Brand.track, overflow: 'hidden' },
  fill: { height: 6, borderRadius: Radius.pill, backgroundColor: Brand.red },
});