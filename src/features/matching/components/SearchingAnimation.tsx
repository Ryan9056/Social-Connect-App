import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/constants/brand';

const STATUS_LINES = [
  'Reading your profile…',
  'Comparing interests and personality…',
  'Balancing group size and vibe…',
];
const DOT_COLORS = ['#7A3FA0', '#1F6F6B', '#D98A1F'];
const SIZE = 260;
const INNER = 160;

/** One "?" dot riding a ring. Rotating the ring (and counter-rotating the dot) keeps the "?" upright. */
function OrbitDot({ progress, radius, color, offset, reverse }: {
  progress: Animated.Value; radius: number; color: string; offset: number; reverse?: boolean;
}) {
  const from = reverse ? 360 + offset : offset;
  const to = reverse ? offset : 360 + offset;
  const spin = progress.interpolate({ inputRange: [0, 1], outputRange: [`${from}deg`, `${to}deg`] });
  const unspin = progress.interpolate({ inputRange: [0, 1], outputRange: [`${-from}deg`, `${-to}deg`] });
  return (
    <Animated.View style={[styles.arm, { transform: [{ rotate: spin }] }]}>
      <Animated.View
        style={[styles.dot, { backgroundColor: color, top: SIZE / 2 - radius - 19, transform: [{ rotate: unspin }] }]}>
        <AppText variant="label" color={Brand.textOnRed}>?</AppText>
      </Animated.View>
    </Animated.View>
  );
}

export function SearchingAnimation({ initials }: { initials: string }) {
  const orbit = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const line = useRef(new Animated.Value(1)).current;
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(orbit, { toValue: 1, duration: 7000, easing: Easing.linear, useNativeDriver: true }),
    );
    const beat = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    spin.start();
    beat.start();
    return () => {
      spin.stop();
      beat.stop();
    };
  }, [orbit, pulse]);

  // Cycle the subtext with a quick fade out / in.
  useEffect(() => {
    const timer = setInterval(() => {
      Animated.timing(line, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
        setLineIndex((i) => (i + 1) % STATUS_LINES.length);
        Animated.timing(line, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [line]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  return (
    <View style={styles.wrap} accessibilityLabel="Finding your group" accessibilityRole="progressbar">
      <View style={styles.stage}>
        <View style={[styles.ring, { width: INNER, height: INNER, borderRadius: INNER / 2 }]} />
        <View style={[styles.ring, { width: SIZE - 4, height: SIZE - 4, borderRadius: (SIZE - 4) / 2 }]} />
        <OrbitDot progress={orbit} radius={INNER / 2} color={DOT_COLORS[0]} offset={200} reverse />
        <OrbitDot progress={orbit} radius={SIZE / 2 - 2} color={DOT_COLORS[1]} offset={110} />
        <OrbitDot progress={orbit} radius={SIZE / 2 - 2} color={DOT_COLORS[2]} offset={290} />
        <Animated.View style={{ transform: [{ scale }] }}>
          <Avatar name={initials} size={78} />
        </Animated.View>
      </View>
      <AppText variant="display" align="center" style={styles.title}>Finding your group</AppText>
      <Animated.View style={{ opacity: line }}>
        <AppText align="center" color={Brand.textMuted}>{STATUS_LINES[lineIndex]}</AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  stage: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  ring: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C9C2B2',
  },
  arm: { position: 'absolute', width: SIZE, height: SIZE },
  dot: {
    position: 'absolute',
    left: SIZE / 2 - 19,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 26 },
});