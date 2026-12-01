import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import type { MemberAvailability } from '@/features/availability/api';
import { WeekGrid, type GridCell } from '@/features/availability/components/WeekGrid';
import { bestWindow, overlapCounts } from '@/features/availability/overlap';
import { DAY_NAMES, formatWindow, SLOT_COUNT } from '@/features/availability/slots';

/** Darker red = more of the group is free that hour. */
const shade = (count: number, total: number) =>
  count === 0 ? Brand.surface : `rgba(193, 0, 31, ${(0.14 + 0.86 * (count / Math.max(total, 1))).toFixed(2)})`;

const LEGEND = [0, 0.25, 0.5, 0.75, 1];

/** "Group overlap" tab: who is free when, plus the best time for everyone. */
export function GroupOverlap({ members }: { members: MemberAvailability[] }) {
  const total = members.length;
  const counts = overlapCounts(members.map((m) => m.slots));
  const best = bestWindow(counts);
  const bestSet = new Set(best?.indexes ?? []);
  const anyone = members.some((m) => m.added);

  const cells: GridCell[] = Array.from({ length: SLOT_COUNT }, (_, i) => {
    const c = counts[i];
    return {
      fill: shade(c, total),
      text: c > 0 ? String(c) : undefined,
      textColor: c / Math.max(total, 1) > 0.5 ? Brand.textOnRed : Brand.text,
      outlined: bestSet.has(i),
    };
  });

  return (
    <View style={styles.wrap}>
      <Card style={styles.card}>
        <WeekGrid cells={cells} />
        <View style={styles.legend}>
          <AppText variant="caption" color={Brand.textMuted}>fewer</AppText>
          <View style={styles.legendBar}>
            {LEGEND.map((f) => (
              <View key={f} style={[styles.legendStep, { backgroundColor: f === 0 ? Brand.surface : shade(f * total, total) }]} />
            ))}
          </View>
          <AppText variant="caption" color={Brand.textMuted}>more free</AppText>
        </View>
      </Card>

      <View style={styles.chips}>
        {members.map((m) => (
          <View key={m.profileId} style={[styles.chip, m.added ? styles.chipOn : styles.chipOff]}>
            <AppText variant="caption" color={m.added ? Brand.text : Brand.textMuted} style={styles.chipText}>
              {m.added ? '✓ ' : ''}
              {m.isMe ? 'You' : m.name}
              {m.added ? '' : ' · not yet'}
            </AppText>
          </View>
        ))}
      </View>

      <Card style={styles.best}>
        <AppText variant="caption" color={Brand.textMuted} style={styles.bestEyebrow}>BEST TIME FOR YOUR GROUP</AppText>
        {best ? (
          <>
            <AppText variant="heading" style={styles.bestTime}>
              {DAY_NAMES[best.day]} · {formatWindow(best.startRow, best.span)}
            </AppText>
            <View style={styles.row}>
              <Tag label={`${best.free} of ${total} free`} />
              {best.span === 1 ? (
                <AppText variant="caption" color={Brand.textMuted}>No two-hour stretch works yet</AppText>
              ) : null}
            </View>
          </>
        ) : (
          <AppText color={Brand.textMuted}>
            {anyone
              ? 'No hour works for anyone yet. Try adding more times.'
              : 'Nobody has added times yet. Add yours on the My times tab.'}
          </AppText>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  card: { padding: 14, gap: 12 },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  legendBar: { flexDirection: 'row', gap: 2 },
  legendStep: { width: 22, height: 8, borderRadius: 3, borderWidth: 1, borderColor: Brand.border },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  chipOn: { backgroundColor: Brand.surface, borderColor: Brand.border },
  chipOff: { backgroundColor: 'transparent', borderColor: Brand.border, borderStyle: 'dashed' },
  chipText: { fontWeight: '700' },
  best: { gap: 6 },
  bestEyebrow: { fontWeight: '800', letterSpacing: 1 },
  bestTime: { fontSize: 22, lineHeight: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});