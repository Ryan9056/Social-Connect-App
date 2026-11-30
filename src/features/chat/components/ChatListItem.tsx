import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/constants/brand';
import type { ChatPreview } from '@/features/chat/types';

/** Display-only row (no press handler yet). */
export function ChatListItem({ chat, last }: { chat: ChatPreview; last?: boolean }) {
  return (
    <View style={styles.row}>
      <Avatar name={chat.groupName} size={50} color={chat.color} />
      <View style={[styles.body, !last && styles.divider]}>
        <View style={styles.top}>
          <AppText variant="label" numberOfLines={1} style={styles.name}>{chat.groupName}</AppText>
          <AppText variant="caption" color={chat.unread ? Brand.red : Brand.textMuted}>{chat.time}</AppText>
        </View>
        <View style={styles.top}>
          <AppText color={Brand.textMuted} numberOfLines={2} style={styles.preview}>{chat.lastMessage}</AppText>
          {chat.unread ? <View style={styles.dot} /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingLeft: 16 },
  body: { flex: 1, gap: 3, paddingVertical: 12, paddingRight: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: Brand.border },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontSize: 15 },
  preview: { flex: 1, fontSize: 14, lineHeight: 19 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Brand.red },
});