import { StyleSheet, View } from 'react-native';

import { BAR_COUNT, filledBars, scoreColor, unfilledBarColor } from '@/features/matching/scoreLevel';

/** Phone-signal style bars: more filled and greener for a higher score, fewer and redder for a lower one. */
export function SignalBars({ score, height = 28 }: { score: number; height?: number }) {
  const filled = filledBars(score);
  const color = scoreColor(score);
  return (
    <View
      style={[styles.row, { height }]}
      accessibilityRole="image"
      accessibilityLabel={`${filled} of ${BAR_COUNT} bars`}>
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 6,
            height: height * (0.36 + (0.64 * i) / (BAR_COUNT - 1)),
            borderRadius: 2,
            backgroundColor: i < filled ? color : unfilledBarColor,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
});