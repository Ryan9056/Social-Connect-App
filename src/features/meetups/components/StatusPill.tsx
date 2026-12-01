import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand, Radius } from '@/constants/brand';

const TONES = {
  green: { bg: '#E3F2E7', fg: Brand.success },
  amber: { bg: '#FFF1D6', fg: '#B5740F' },
  grey: { bg: Brand.surfaceMuted, fg: Brand.textMuted },
  red: { bg: Brand.redSoft, fg: Brand.red },
} as const;

/** Small coloured status label (Going, Pending, Confirmed...). */
export function StatusPill({ label, tone }: { label: string; tone: keyof typeof TONES }) {
  const t = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <AppText variant="caption" color={t.fg} style={styles.text}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill, alignSelf: 'flex-start' },
  text: { fontWeight: '800' },
});