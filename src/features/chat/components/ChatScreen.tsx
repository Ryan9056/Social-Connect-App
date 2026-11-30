import { StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/layout/TabScreen';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Brand, Radius } from '@/constants/brand';
import { ChatListItem } from '@/features/chat/components/ChatListItem';
import { CURRENT_CHATS, PREVIOUS_CHATS } from '@/features/chat/mock/mockChats';
import type { ChatPreview } from '@/features/chat/types';

function ChatGroup({ title, chats }: { title: string; chats: ChatPreview[] }) {
  return (
    <View style={{ gap: 10 }}>
      <SectionLabel title={title} />
      <Card style={styles.list}>
        {chats.map((c, i) => <ChatListItem key={c.id} chat={c} last={i === chats.length - 1} />)}
      </Card>
    </View>
  );
}

/** iMessage-style list of group chats. Mock data, display only. */
export function ChatScreen() {
  return (
    <TabScreen title="Chat">
      <View style={styles.search}>
        <AppText color={Brand.textMuted}>Search</AppText>
      </View>
      <ChatGroup title="Current group" chats={CURRENT_CHATS} />
      <ChatGroup title="Previous groups" chats={PREVIOUS_CHATS} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 0, paddingVertical: 4, overflow: 'hidden' },
  search: { backgroundColor: Brand.surfaceMuted, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 10 },
});