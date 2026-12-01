import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/constants/brand';
import { avatarColor } from '@/features/chat/avatarColor';
import { formatSeparator } from '@/features/chat/format';
import type { ChatMessage } from '@/features/chat/types';

export type MessageRow = {
  message: ChatMessage;
  mine: boolean;
  senderName: string;
  /** A time divider is drawn above this message. */
  showSeparator: boolean;
  /** First / last bubble in a run of messages from the same person. */
  firstInRun: boolean;
  lastInRun: boolean;
};

const AVATAR = 28;

/** One iMessage-style bubble: yours on the right in red, everyone else on the left in grey. */
export function MessageBubble({ row, onRetry }: { row: MessageRow; onRetry: (id: string) => void }) {
  const { message, mine, senderName, showSeparator, firstInRun, lastInRun } = row;
  const failed = message.state === 'failed';

  return (
    <View>
      {showSeparator ? (
        <AppText variant="caption" color={Brand.textMuted} align="center" style={styles.separator}>
          {formatSeparator(message.sentAt)}
        </AppText>
      ) : null}

      {!mine && firstInRun ? (
        <AppText variant="caption" color={Brand.textMuted} style={styles.name}>{senderName}</AppText>
      ) : null}

      <View style={[styles.line, mine ? styles.lineMine : styles.lineTheirs, { marginTop: firstInRun ? 6 : 2 }]}>
        {!mine ? (
          <View style={styles.avatarSlot}>
            {lastInRun ? <Avatar name={senderName} size={AVATAR} color={avatarColor(senderName)} /> : null}
          </View>
        ) : null}

        <Pressable
          disabled={!failed}
          onPress={() => onRetry(message.id)}
          accessibilityLabel={failed ? 'Message not delivered. Tap to retry.' : undefined}
          style={[
            styles.bubble,
            mine ? styles.bubbleMine : styles.bubbleTheirs,
            // The last bubble in a run gets the little "tail" corner.
            lastInRun && (mine ? styles.tailMine : styles.tailTheirs),
            message.state === 'sending' && styles.sending,
          ]}>
          <AppText color={mine ? Brand.textOnRed : Brand.text} style={styles.text}>{message.text}</AppText>
        </Pressable>
      </View>

      {failed ? (
        <Pressable onPress={() => onRetry(message.id)} accessibilityRole="button">
          <AppText variant="caption" color={Brand.red} align="right" style={styles.failed}>
            Not Delivered · Tap to retry
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  separator: { marginTop: 14, marginBottom: 6, fontSize: 12 },
  name: { marginLeft: AVATAR + 14, marginBottom: 1, fontSize: 12 },
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  lineMine: { justifyContent: 'flex-end' },
  lineTheirs: { justifyContent: 'flex-start' },
  avatarSlot: { width: AVATAR, height: AVATAR },
  bubble: { maxWidth: '76%', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 19 },
  bubbleMine: { backgroundColor: Brand.red },
  bubbleTheirs: { backgroundColor: Brand.surfaceMuted },
  tailMine: { borderBottomRightRadius: 5 },
  tailTheirs: { borderBottomLeftRadius: 5 },
  sending: { opacity: 0.6 },
  text: { fontSize: 16, lineHeight: 21 },
  failed: { marginTop: 3, marginRight: 4, fontSize: 12 },
});