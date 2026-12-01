import { useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, StyleSheet, View, type HostInstance, type LayoutChangeEvent } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';
import { DAY_COUNT, DAY_LABELS, HOUR_COUNT, SLOT_COUNT, rowLabel, slotIndex } from '@/features/availability/slots';

export type GridCell = {
  fill: string;
  /** Small text inside the cell (the head-count in the overlap view). */
  text?: string;
  textColor?: string;
  /** Dark outline, used to mark the best time. */
  outlined?: boolean;
};

const GAP = 3;
const CELL_H = 26;
const LABEL_W = 30;
const HEADER_H = 22;

/**
 * The 7 x 13 week grid. Read-only unless `onPaintStart` / `onPaint` are given: tap a cell to flip it, or press and
 * drag across cells to turn a whole stretch on (or off, if the first cell you touched was already on).
 */
export function WeekGrid({
  cells,
  onPaintStart,
  onPaint,
  onPaintEnd,
}: {
  cells: GridCell[];
  /** Called when a touch begins on a cell; return the value the drag will paint (true = on). */
  onPaintStart?: (index: number) => boolean;
  onPaint?: (index: number, value: boolean) => void;
  onPaintEnd?: () => void;
}) {
  const editable = !!onPaint;
  const [areaWidth, setAreaWidth] = useState(0);
  const areaRef = useRef<HostInstance>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const paintValue = useRef(true);
  const lastIndex = useRef(-1);
  const pending = useRef<{ x: number; y: number } | null>(null);

  // PanResponder is created once, so it reads the latest props through this ref.
  const live = useRef({ areaWidth, onPaintStart, onPaint, onPaintEnd });
  live.current = { areaWidth, onPaintStart, onPaint, onPaintEnd };

  const cellW = areaWidth > 0 ? (areaWidth - GAP * (DAY_COUNT - 1)) / DAY_COUNT : 0;

  const paintAt = (pageX: number, pageY: number, first: boolean) => {
    const o = origin.current;
    const w = live.current.areaWidth;
    if (!o || w <= 0) return;
    const cw = (w - GAP * (DAY_COUNT - 1)) / DAY_COUNT;
    const col = Math.floor((pageX - o.x) / (cw + GAP));
    const row = Math.floor((pageY - o.y) / (CELL_H + GAP));
    if (col < 0 || col >= DAY_COUNT || row < 0 || row >= HOUR_COUNT) return;
    const index = slotIndex(col, row);
    if (index === lastIndex.current) return;
    lastIndex.current = index;
    if (first) paintValue.current = live.current.onPaintStart?.(index) ?? true;
    live.current.onPaint?.(index, paintValue.current);
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!live.current.onPaint,
        onMoveShouldSetPanResponder: () => !!live.current.onPaint,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e, g) => {
          lastIndex.current = -1;
          origin.current = null;
          pending.current = { x: g.x0, y: g.y0 };
          areaRef.current?.measureInWindow((x, y) => {
            origin.current = { x, y };
            const p = pending.current;
            if (p) {
              paintAt(p.x, p.y, true);
              pending.current = null;
            }
          });
        },
        onPanResponderMove: (_e, g) => {
          if (!origin.current) {
            pending.current = { x: g.moveX, y: g.moveY };
            return;
          }
          paintAt(g.moveX, g.moveY, false);
        },
        onPanResponderRelease: () => live.current.onPaintEnd?.(),
        onPanResponderTerminate: () => live.current.onPaintEnd?.(),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const onLayout = (e: LayoutChangeEvent) => setAreaWidth(e.nativeEvent.layout.width);

  return (
    <View>
      <View style={styles.headerRow}>
        <View style={{ width: LABEL_W }} />
        <View style={styles.headerCells}>
          {DAY_LABELS.map((d, i) => (
            <AppText key={i} variant="caption" color={Brand.textMuted} align="center" style={styles.dayLabel}>
              {d}
            </AppText>
          ))}
        </View>
      </View>

      <View style={styles.body}>
        <View style={{ width: LABEL_W }}>
          {Array.from({ length: HOUR_COUNT }, (_, r) => (
            <View key={r} style={styles.rowLabelBox}>
              <AppText variant="caption" color={Brand.textMuted} style={styles.rowLabel}>{rowLabel(r)}</AppText>
            </View>
          ))}
        </View>

        <View
          ref={areaRef}
          onLayout={onLayout}
          accessibilityLabel="Weekly availability grid"
          style={[styles.area, Platform.OS === 'web' && ({ touchAction: 'none', userSelect: 'none', cursor: editable ? 'pointer' : 'default' } as object)]}
          {...(editable ? responder.panHandlers : {})}>
          {cellW > 0
            ? Array.from({ length: HOUR_COUNT }, (_, r) => (
                <View key={r} style={styles.cellRow}>
                  {Array.from({ length: DAY_COUNT }, (_, d) => {
                    const i = slotIndex(d, r);
                    const cell = cells[i] ?? { fill: Brand.surface };
                    return (
                      <View
                        key={d}
                        pointerEvents="none"
                        style={[
                          styles.cell,
                          { width: cellW, backgroundColor: cell.fill },
                          cell.outlined && styles.outlined,
                        ]}>
                        {cell.text ? (
                          <AppText variant="caption" color={cell.textColor ?? Brand.text} style={styles.cellText}>
                            {cell.text}
                          </AppText>
                        ) : null}
                      </View>
                    );
                  })}
                </View>
              ))
            : null}
        </View>
      </View>
    </View>
  );
}

export const EMPTY_CELLS: GridCell[] = Array.from({ length: SLOT_COUNT }, () => ({ fill: Brand.surface }));

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', height: HEADER_H, alignItems: 'center' },
  headerCells: { flex: 1, flexDirection: 'row', gap: GAP },
  dayLabel: { flex: 1, fontWeight: '700' },
  body: { flexDirection: 'row' },
  rowLabelBox: { height: CELL_H, marginBottom: GAP, justifyContent: 'center' },
  rowLabel: { fontSize: 11 },
  area: { flex: 1 },
  cellRow: { flexDirection: 'row', gap: GAP, marginBottom: GAP, height: CELL_H },
  cell: {
    height: CELL_H,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Brand.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlined: { borderWidth: 2, borderColor: Brand.black },
  cellText: { fontSize: 11, fontWeight: '800' },
});