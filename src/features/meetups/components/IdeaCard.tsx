import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormMessage } from '@/components/ui/FormMessage';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { addressLine, costLabel, durationLabel, ideaEmoji, whenLabel } from '@/features/meetups/format';
import type { Suggestion } from '@/features/meetups/recommend';

/** The idea in focus: what it is, when and where, why it fits the group, and the button that sends it to everyone. */
export function IdeaCard({
  suggestion,
  eyebrow,
  busy,
  error,
  onSuggest,
}: {
  suggestion: Suggestion;
  eyebrow: string;
  busy: boolean;
  error: string | null;
  onSuggest: () => void;
}) {
  const { idea } = suggestion;
  const address = addressLine(idea.place);

  return (
    <Card style={styles.card}>
      <AppText variant="label" color={Brand.red} style={styles.eyebrow}>{eyebrow}</AppText>

      <View style={styles.row}>
        <View style={styles.tile}><AppText style={styles.emoji}>{ideaEmoji(idea)}</AppText></View>
        <View style={styles.flex}>
          <AppText variant="heading">{idea.name}</AppText>
          <AppText variant="caption" color={Brand.textMuted}>
            {whenLabel(suggestion.day, suggestion.startMin, suggestion.endMin)} · {durationLabel(idea.durationMinutes)}
          </AppText>
          <AppText variant="caption" color={Brand.textMuted}>
            {idea.place.name}{address ? ` · ${address}` : ''}
          </AppText>
        </View>
      </View>

      {idea.description ? <AppText color={Brand.textMuted}>{idea.description}</AppText> : null}

      <View style={styles.block}>
        <AppText variant="caption" color={Brand.textMuted} style={styles.eyebrow}>WHY IT FITS</AppText>
        <View style={styles.tags}>
          {suggestion.fitTags.map((t) => <Tag key={t} label={t} />)}
          {suggestion.noSharedTime ? null : <Tag label={`${suggestion.free} of ${suggestion.total} free then`} />}
          <Tag label={costLabel(idea.cost)} />
          <Tag label={idea.indoor ? 'Indoors' : 'Outdoors'} />
        </View>
        {suggestion.noSharedTime ? (
          <AppText variant="caption" color={Brand.textMuted}>
            Nobody has marked this length of time as free yet, so this is only a starting point. Your group can still say yes.
          </AppText>
        ) : null}
        {suggestion.fitTags.length === 0 ? (
          <AppText variant="caption" color={Brand.textMuted}>None of your group's interests match this one directly.</AppText>
        ) : null}
      </View>

      {error ? <FormMessage>{error}</FormMessage> : null}
      <Button label="Suggest to my group" loading={busy} onPress={onSuggest} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  eyebrow: { letterSpacing: 1, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  flex: { flex: 1, gap: 1 },
  tile: { width: 52, height: 52, borderRadius: 14, backgroundColor: Brand.redSoft, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 26, lineHeight: 32 },
  block: { gap: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});