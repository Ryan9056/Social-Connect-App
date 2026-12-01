import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Brand } from '@/constants/brand';
import { WeekGrid, type GridCell } from '@/features/availability/components/WeekGrid';
import type { SaveState } from '@/features/availability/hooks/useAvailability';
import { countSelected, type Slots } from '@/features/availability/slots';

const ON: GridCell = { fill: Brand.red };
const OFF: GridCell = { fill: Brand.surface };

/** "My times" tab: tap or drag to mark the hours you're free. */
export function MyTimes({
  slots,
  onChange,
  saveState,
  error,
  onRetry,
}: {
  slots: Slots;
  onChange: (next: Slots) => void;
  saveState: SaveState;
  error: string | null;
  onRetry: () => void;
}) {
  const hours = countSelected(slots);
  const cells = slots.map((on) => (on ? ON : OFF));

  const status =
    saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved ✓' : saveState === 'error' ? null : '';

  return (
    <Card style={styles.card}>
      <WeekGrid
        cells={cells}
        onPaintStart={(i) => !slots[i]}
        onPaint={(i, value) => {
          if (slots[i] === value) return;
          const next = slots.slice();
          next[i] = value;
          onChange(next);
        }}
      />
      <View style={styles.footer}>
        <AppText variant="caption" color={Brand.textMuted}>
          {hours} {hours === 1 ? 'hr' : 'hrs'} selected
        </AppText>
        {saveState === 'error' ? (
          <Pressable onPress={onRetry} accessibilityRole="button">
            <AppText variant="caption" color={Brand.red} style={styles.err}>
              Couldn't save{error ? `: ${error}` : ''} · Tap to retry
            </AppText>
          </Pressable>
        ) : (
          <AppText variant="caption" color={Brand.textMuted}>{status}</AppText>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, gap: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  err: { fontWeight: '700', flexShrink: 1, textAlign: 'right' },
});