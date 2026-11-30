import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Brand } from '@/constants/brand';

/** Centered "nothing here yet" card with an optional call to action. */
export function EmptyState({
  glyph,
  title,
  message,
  actionLabel,
  onActionPress,
}: {
  glyph: string;
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
}) {
  return (
    <Card style={styles.card}>
      <View style={styles.glyph}>
        <AppText style={styles.glyphText}>{glyph}</AppText>
      </View>
      <AppText variant="heading" align="center">{title}</AppText>
      <AppText align="center" color={Brand.textMuted}>{message}</AppText>
      {actionLabel ? <Button label={actionLabel} onPress={onActionPress} style={styles.button} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 10, paddingVertical: 28 },
  glyph: { width: 64, height: 64, borderRadius: 32, backgroundColor: Brand.redSoft, alignItems: 'center', justifyContent: 'center' },
  glyphText: { fontSize: 28, lineHeight: 34 },
  button: { alignSelf: 'stretch', marginTop: 8 },
});