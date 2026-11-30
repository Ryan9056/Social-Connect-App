import { StyleSheet, View, type ViewProps } from 'react-native';

import { Brand, Radius } from '@/constants/brand';

/** Black hero card with the red corner circle from the video's group card. */
export function DarkCard({ style, children, ...rest }: ViewProps) {
  return (
    <View style={[styles.card, style]} {...rest}>
      <View style={styles.corner} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Brand.black, borderRadius: Radius.lg, padding: 18, overflow: 'hidden', gap: 14 },
  corner: {
    position: 'absolute',
    top: -34,
    right: -34,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Brand.red,
  },
});