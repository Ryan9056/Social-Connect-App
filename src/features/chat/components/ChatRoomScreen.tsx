import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { FormMessage } from '@/components/ui/FormMessage';
import { Brand, Layout } from '@/constants/brand';
import { CHAT_HREF } from '@/constants/routes';
import { MessageBubble, type MessageRow } from '@/features/chat/components/MessageBubble';
import { MessageComposer } from '@/features/chat/components/MessageComposer';
import { SEPARATOR_GAP_MS } from '@/features/chat/format';
import { useChats } from '@/features/chat/hooks/useChats';
import { useConversation } from '@/features/chat/hooks/useConversation';

/** A group conversation: bubbles, time dividers, live updates, and a message box. */
export function ChatRoomScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { chats, meId } = useChats();
  const chat = chats?.find((c) => c.id === id);
  const { messages, loading, error, loadingOlder, loadOlder, send, retry } = useConversation(id, meId);
  const listRef = useRef<FlatList<MessageRow>>(null);
  const insets = useSafeAreaInsets();

  // The home-indicator gap is only needed when the keyboard is closed; with it open the box sits right on the keyboard.
  const [keyboardUp, setKeyboardUp] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardUp(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const names = useMemo(() => new Map((chat?.members ?? []).map((m) => [m.id, m.name])), [chat]);

  // Oldest -> newest, with run/divider info, then reversed because the list is upside down (newest at the bottom).
  const rows = useMemo<MessageRow[]>(() => {
    const out = messages.map((message, i) => {
      const prev = messages[i - 1];
      const next = messages[i + 1];
      const showSeparator =
        !prev || new Date(message.sentAt).getTime() - new Date(prev.sentAt).getTime() >= SEPARATOR_GAP_MS;
      const nextBreaks =
        !next ||
        next.senderId !== message.senderId ||
        new Date(next.sentAt).getTime() - new Date(message.sentAt).getTime() >= SEPARATOR_GAP_MS;
      return {
        message,
        mine: message.senderId === meId,
        senderName: names.get(message.senderId) ?? 'Member',
        showSeparator,
        firstInRun: showSeparator || !prev || prev.senderId !== message.senderId,
        lastInRun: nextBreaks,
      };
    });
    return out.reverse();
  }, [messages, meId, names]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace(CHAT_HREF));
  const others = (chat?.members ?? []).filter((m) => m.id !== meId).map((m) => m.name);
  const ended = chat?.status === 'archived';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={styles.column} behavior="padding">
        <View style={styles.header}>
          <BackButton onPress={goBack} />
          <View style={styles.titleBlock}>
            <AppText variant="label" numberOfLines={1} style={styles.title}>{chat?.name ?? 'Chat'}</AppText>
            {others.length > 0 ? (
              <AppText variant="caption" color={Brand.textMuted} numberOfLines={1}>
                {others.join(', ')}
              </AppText>
            ) : null}
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.flex}>
          {loading ? (
            <ActivityIndicator color={Brand.red} style={styles.loading} />
          ) : (
            <FlatList
              ref={listRef}
              data={rows}
              inverted
              keyExtractor={(r) => r.message.id}
              renderItem={({ item }) => <MessageBubble row={item} onRetry={retry} />}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              showsVerticalScrollIndicator={false}
              onEndReached={loadOlder}
              onEndReachedThreshold={0.4}
              ListFooterComponent={
                <View>
                  {loadingOlder ? <ActivityIndicator color={Brand.red} style={styles.older} /> : null}
                  {ended ? (
                    <AppText variant="caption" color={Brand.textMuted} align="center" style={styles.notice}>
                      This group is no longer active, but you can still message each other.
                    </AppText>
                  ) : null}
                  {error ? <FormMessage>{error}</FormMessage> : null}
                  {!error && messages.length === 0 ? (
                    <AppText color={Brand.textMuted} align="center" style={styles.empty}>
                      No messages yet. Say hi 👋
                    </AppText>
                  ) : null}
                </View>
              }
            />
          )}
          <MessageComposer
            onSend={(text) => {
              send(text);
              listRef.current?.scrollToOffset({ offset: 0, animated: true });
            }}
          />
          <View style={{ height: keyboardUp ? 0 : insets.bottom }} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Brand.background },
  flex: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: Layout.maxContentWidth, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Brand.border,
  },
  titleBlock: { flex: 1, alignItems: 'center', gap: 1 },
  title: { fontSize: 16 },
  headerSpacer: { width: 36 },
  loading: { marginTop: 40 },
  listContent: { paddingHorizontal: 12, paddingVertical: 10, flexGrow: 1 },
  older: { marginVertical: 12 },
  notice: { marginVertical: 14, paddingHorizontal: 24 },
  empty: { marginTop: 40 },
});