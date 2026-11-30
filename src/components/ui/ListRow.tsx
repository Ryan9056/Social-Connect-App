import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';

/** Label/value row for settings-style lists. */
export function ListRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <AppText color={Brand.textMuted}>{label}</AppText>
      <AppText style={styles.value} numberOfLines={1}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 13 },
  divider: { borderBottomWidth: 1, borderBottomColor: Brand.border },
  value: { fontWeight: '700', flexShrink: 1, textAlign: 'right' },
});