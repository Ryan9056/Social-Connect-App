import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';
import { costLabel, ideaEmoji, whenLabel } from '@/features/meetups/format';
import type { Suggestion } from '@/features/meetups/recommend';

/** One alternative idea in the "Other ideas" list. Tapping it brings it to the top to look at. */
export function IdeaRow({ suggestion, last, onPress }: { suggestion: Suggestion; last: boolean; onPress: () => void }) {
  const { idea } = suggestion;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Look at ${idea.name}`}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && styles.pressed]}>
      <View style={styles.tile}><AppText style={styles.emoji}>{ideaEmoji(idea)}</AppText></View>
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={1}>{idea.name}</AppText>
        <AppText variant="caption" color={Brand.textMuted} numberOfLines={1}>
          {whenLabel(suggestion.day, suggestion.startMin, suggestion.endMin)} · {costLabel(idea.cost)}
        </AppText>
      </View>
      <AppText color={Brand.textMuted} style={styles.chevron}>›</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: Brand.border },
  pressed: { backgroundColor: Brand.surfaceMuted },
  tile: { width: 38, height: 38, borderRadius: 11, backgroundColor: Brand.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 19, lineHeight: 24 },
  text: { flex: 1, gap: 1 },
  chevron: { fontSize: 22, lineHeight: 24 },
});