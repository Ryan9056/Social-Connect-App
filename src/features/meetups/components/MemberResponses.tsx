import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/constants/brand';
import { memberProfileHref } from '@/constants/routes';
import { avatarColor } from '@/features/chat/avatarColor';
import { StatusPill } from '@/features/meetups/components/StatusPill';
import type { MeetupMember } from '@/features/meetups/types';

/** Who is going and who hasn't answered yet. Tapping a person opens their profile. */
export function MemberResponses({ members }: { members: MeetupMember[] }) {
  const router = useRouter();
  return (
    <View>
      {members.map((m, i) => (
        <Pressable
          key={m.id}
          disabled={m.isMe}
          onPress={() => router.push(memberProfileHref(m.id))}
          accessibilityRole="button"
          accessibilityLabel={m.isMe ? 'You' : `View ${m.name}'s profile`}
          style={[styles.row, i < members.length - 1 && styles.divider]}>
          <Avatar name={m.name} size={36} color={avatarColor(m.name)} />
          <View style={styles.text}>
            <AppText variant="label" numberOfLines={1}>{m.isMe ? 'You' : m.name}</AppText>
            {m.suggested ? <AppText variant="caption" color={Brand.textMuted}>Suggested it</AppText> : null}
          </View>
          {m.rsvp === 'going' ? (
            <StatusPill label="Going" tone="green" />
          ) : m.rsvp === 'not_going' ? (
            <StatusPill label="Declined" tone="red" />
          ) : m.rsvp === 'maybe' ? (
            <StatusPill label="Maybe" tone="amber" />
          ) : (
            <StatusPill label="Pending" tone="amber" />
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  divider: { borderBottomWidth: 1, borderBottomColor: Brand.border },
  text: { flex: 1, gap: 1 },
});