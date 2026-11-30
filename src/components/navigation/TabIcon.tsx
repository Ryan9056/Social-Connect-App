import { StyleSheet, View } from 'react-native';

export type TabIconName = 'home' | 'calendar' | 'people' | 'chat' | 'person';

/**
 * Tiny dependency-free tab icons drawn with Views (identical on iOS, Android and web).
 * Swap this file for an icon library later without touching the tab config.
 */
export function TabIcon({ name, color, filled }: { name: TabIconName; color: string; filled: boolean }) {
  const fill = filled ? color : 'transparent';
  return (
    <View style={styles.box}>
      {name === 'home' && (
        <>
          <View style={[styles.roof, { borderBottomColor: color }]} />
          <View style={[styles.house, { borderColor: color, backgroundColor: fill }]} />
        </>
      )}
      {name === 'calendar' && (
        <View style={[styles.cal, { borderColor: color }]}>
          <View style={[styles.calBar, { backgroundColor: color }]} />
          <View style={[styles.calDot, { backgroundColor: filled ? color : 'transparent', borderColor: color }]} />
        </View>
      )}
      {name === 'people' && (
        <>
          <View style={[styles.circle, { left: 1, borderColor: color, backgroundColor: fill }]} />
          <View style={[styles.circle, { right: 1, borderColor: color, backgroundColor: fill }]} />
        </>
      )}
      {name === 'chat' && (
        <>
          <View style={[styles.bubble, { borderColor: color, backgroundColor: fill }]} />
          <View style={[styles.tail, { borderTopColor: color }]} />
        </>
      )}
      {name === 'person' && (
        <>
          <View style={[styles.head, { borderColor: color, backgroundColor: fill }]} />
          <View style={[styles.shoulders, { borderColor: color, backgroundColor: fill }]} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  roof: {
    position: 'absolute',
    top: 1,
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  house: { position: 'absolute', bottom: 2, width: 17, height: 11, borderWidth: 2, borderRadius: 2 },
  cal: { width: 22, height: 20, borderWidth: 2, borderRadius: 4, overflow: 'hidden', alignItems: 'center' },
  calBar: { width: '100%', height: 5 },
  calDot: { marginTop: 3, width: 6, height: 6, borderRadius: 3, borderWidth: 1.5 },
  circle: { position: 'absolute', top: 6, width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  bubble: { width: 22, height: 17, borderWidth: 2, borderRadius: 7, marginTop: -2 },
  tail: {
    position: 'absolute',
    bottom: 2,
    left: 6,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  head: { position: 'absolute', top: 1, width: 11, height: 11, borderRadius: 6, borderWidth: 2 },
  shoulders: {
    position: 'absolute',
    bottom: 1,
    width: 20,
    height: 10,
    borderWidth: 2,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
});