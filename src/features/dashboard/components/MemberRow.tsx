import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand, Radius } from '@/constants/brand';
import { memberProfileHref } from '@/constants/routes';
import type { GroupMember } from '@/features/dashboard/types';

export function MemberRow({ member }: { member: GroupMember }) {
  const router = useRouter();
  return (
    <Pressable
      style={styles.row}
      accessibilityRole="button"
      accessibilityLabel={`View ${member.name}'s profile`}
      onPress={() => router.push(memberProfileHref(member.id))}>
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
      <View style={[styles.badge, member.status === 'accepted' ? styles.accepted : styles.pending]}>
        <AppText variant="caption" color={member.status === 'accepted' ? Brand.success : '#9A6200'} style={styles.badgeText}>
          {member.status === 'accepted' ? 'Accepted' : 'Pending'}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill },
  accepted: { backgroundColor: '#E1F1E6' },
  pending: { backgroundColor: '#FBEBCB' },
  badgeText: { fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  middle: { flex: 1, gap: 6 },
  track: { height: 6, borderRadius: Radius.pill, backgroundColor: Brand.track, overflow: 'hidden' },
  fill: { height: 6, borderRadius: Radius.pill, backgroundColor: Brand.red },
});