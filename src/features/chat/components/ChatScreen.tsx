import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';

import { TabScreen } from '@/components/layout/TabScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { FormMessage } from '@/components/ui/FormMessage';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Brand, Radius } from '@/constants/brand';
import { chatRoomHref } from '@/constants/routes';
import { ChatListItem } from '@/features/chat/components/ChatListItem';
import { useChats } from '@/features/chat/hooks/useChats';
import type { ChatSummary } from '@/features/chat/types';

/** iMessage-style list: your current group on top, then groups you've finished, newest message first. */
export function ChatScreen() {
  const router = useRouter();
  const { chats, meId, error, isUnread } = useChats();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const shown = (chats ?? []).filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.members.some((m) => m.name.toLowerCase().includes(q)),
  );
  const current = shown.filter((c) => c.status === 'active');
  const previous = shown.filter((c) => c.status !== 'active');

  const section = (title: string, list: ChatSummary[]) =>
    list.length === 0 ? null : (
      <View style={{ gap: 10 }}>
        <SectionLabel title={title} />
        <Card style={styles.list}>
          {list.map((c, i) => (
            <ChatListItem
              key={c.id}
              chat={c}
              meId={meId}
              unread={isUnread(c)}
              last={i === list.length - 1}
              onPress={() => router.push(chatRoomHref(c.id))}
            />
          ))}
        </Card>
      </View>
    );

  return (
    <TabScreen title="Chat">
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search"
        placeholderTextColor={Brand.textMuted}
        style={styles.search}
        autoCorrect={false}
      />
      {error ? <FormMessage>{error}</FormMessage> : null}
      {chats === null && !error ? <ActivityIndicator color={Brand.red} style={styles.loading} /> : null}
      {chats !== null && chats.length === 0 ? (
        <View style={styles.empty}>
          <AppText variant="heading" align="center">No chats yet</AppText>
          <AppText color={Brand.textMuted} align="center">
            Your group chat opens here as soon as everyone in your group has accepted.
          </AppText>
        </View>
      ) : null}
      {chats !== null && chats.length > 0 && shown.length === 0 ? (
        <AppText color={Brand.textMuted} align="center">No chats match “{query}”.</AppText>
      ) : null}
      {section('Current group', current)}
      {section('Previous groups', previous)}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 0, paddingVertical: 4, overflow: 'hidden' },
  search: {
    backgroundColor: Brand.surfaceMuted,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: Brand.text,
  },
  loading: { marginTop: 24 },
  empty: { gap: 6, paddingVertical: 40, paddingHorizontal: 24 },
});