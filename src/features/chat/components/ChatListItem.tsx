import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/constants/brand';
import { avatarColor } from '@/features/chat/avatarColor';
import { formatListTime } from '@/features/chat/format';
import type { ChatSummary } from '@/features/chat/types';

/** One row of the chat list: avatar, group name, last message preview, time and an unread dot. */
export function ChatListItem({
  chat,
  meId,
  unread,
  last,
  onPress,
}: {
  chat: ChatSummary;
  meId: string | null;
  unread: boolean;
  last?: boolean;
  onPress: () => void;
}) {
  const sender =
    chat.lastSenderId === meId
      ? 'You'
      : (chat.members.find((m) => m.id === chat.lastSenderId)?.name ?? 'Member');
  const preview = chat.lastMessage ? `${sender}: ${chat.lastMessage}` : 'No messages yet. Say hi!';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open chat ${chat.name}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.avatar}>
        <Avatar name={chat.name} size={50} color={avatarColor(chat.name)} />
      </View>
      <View style={[styles.body, !last && styles.divider]}>
        <View style={styles.top}>
          <AppText variant="label" numberOfLines={1} style={styles.name}>{chat.name}</AppText>
          <AppText variant="caption" color={unread ? Brand.red : Brand.textMuted}>
            {formatListTime(chat.lastAt)}
          </AppText>
        </View>
        <View style={styles.top}>
          <AppText
            color={unread ? Brand.text : Brand.textMuted}
            numberOfLines={2}
            style={[styles.preview, unread && styles.previewUnread]}>
            {preview}
          </AppText>
          {unread ? <View style={styles.dot} /> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingLeft: 16 },
  pressed: { backgroundColor: Brand.surfaceMuted },
  body: { flex: 1, gap: 3, paddingVertical: 12, paddingRight: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: Brand.border },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontSize: 15 },
  preview: { flex: 1, fontSize: 14, lineHeight: 19 },
  previewUnread: { fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Brand.red },
  avatar: { alignSelf: 'center' },
});