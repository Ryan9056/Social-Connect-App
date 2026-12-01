import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';

const MIN_HEIGHT = 32;
const MAX_HEIGHT = 120;

/** iMessage-style input: grows with the text, round send button that lights up once there's something to send. */
export function MessageComposer({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('');
  const [height, setHeight] = useState(MIN_HEIGHT);
  const canSend = text.trim().length > 0;

  const submit = () => {
    if (!canSend) return;
    onSend(text);
    setText('');
    setHeight(MIN_HEIGHT);
  };

  return (
    <View style={styles.bar}>
      <View style={styles.field}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message"
          placeholderTextColor={Brand.textMuted}
          multiline
          numberOfLines={1}
          onContentSizeChange={(e) =>
            setHeight(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.ceil(e.nativeEvent.contentSize.height))))
          }
          maxLength={2000}
          style={[styles.input, { height }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
          // On the web, Enter sends and Shift+Enter makes a new line, like most messaging apps.
          onKeyPress={(e) => {
            const ev = e.nativeEvent as unknown as { key: string; shiftKey?: boolean };
            if (Platform.OS === 'web' && ev.key === 'Enter' && !ev.shiftKey) {
              (e as unknown as { preventDefault?: () => void }).preventDefault?.();
              submit();
            }
          }}
        />
        <Pressable
          onPress={submit}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          style={[styles.send, canSend ? styles.sendOn : styles.sendOff]}>
          <AppText color={Brand.textOnRed} style={styles.arrow}>↑</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 8, backgroundColor: Brand.background },
  field: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 22,
    paddingLeft: 16,
    paddingRight: 5,
    paddingVertical: 5,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    color: Brand.text,
    paddingTop: Platform.OS === 'ios' ? 6 : 4,
    paddingBottom: Platform.OS === 'ios' ? 6 : 4,
  },
  send: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sendOn: { backgroundColor: Brand.red },
  sendOff: { backgroundColor: Brand.track },
  arrow: { fontSize: 18, lineHeight: 20, fontWeight: '800' },
});