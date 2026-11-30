import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';

export type TrackerStep = { key: string; label: string };

/** Horizontal stepper. Steps before `current` are done (green check), `current` is red. */
export function StepTracker({ steps, current }: { steps: readonly TrackerStep[]; current: number }) {
  return (
    <View style={styles.row}>
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const color = done ? Brand.success : active ? Brand.red : Brand.track;
        return (
          <View key={step.key} style={styles.item}>
            <View style={styles.lineRow}>
              <View style={[styles.line, i > 0 && { backgroundColor: i <= current ? Brand.success : Brand.track }]} />
              <View style={[styles.dot, { backgroundColor: done || active ? color : Brand.surface, borderColor: color }]}>
                <AppText variant="caption" color={done || active ? Brand.textOnRed : Brand.textMuted} style={styles.num}>
                  {done ? '✓' : String(i + 1)}
                </AppText>
              </View>
              <View style={[styles.line, i < steps.length - 1 && { backgroundColor: i < current ? Brand.success : Brand.track }]} />
            </View>
            <AppText
              variant="caption"
              align="center"
              color={active ? Brand.text : Brand.textMuted}
              style={active && { fontWeight: '800' }}
              numberOfLines={1}>
              {step.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center', gap: 6 },
  lineRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  line: { flex: 1, height: 2, backgroundColor: 'transparent' },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  num: { fontWeight: '800', fontSize: 11, lineHeight: 14 },
});