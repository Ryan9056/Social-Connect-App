import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { DarkCard } from '@/components/ui/DarkCard';
import { MEETUP_HREF } from '@/constants/routes';
import type { SectionProps } from '@/features/dashboard/sections/types';
import { addressLine, formatTimeRange, FULL_DAY_NAMES, toMinutes } from '@/features/meetups/format';

/** The confirmed meetup on the home screen: what, which day, what time, and where. */
export function MeetupSection({ state }: SectionProps) {
  const router = useRouter();
  const m = state.meetup;
  if (!m) return null;
  return (
    <Pressable onPress={() => router.push(MEETUP_HREF)} accessibilityRole="button" accessibilityLabel="Open meetup details">
      <DarkCard>
        <View style={styles.text}>
          <AppText variant="caption" color="rgba(255,255,255,0.65)" style={styles.eyebrow}>YOUR MEETUP</AppText>
          <AppText variant="heading" color="#FFFFFF" style={styles.title}>{m.name}</AppText>
          <AppText color="rgba(255,255,255,0.75)">{m.groupName}</AppText>
        </View>
        <View style={styles.stats}>
          <Stat value={FULL_DAY_NAMES[m.day]} label="Day" />
          <Stat value={formatTimeRange(toMinutes(m.startTime), toMinutes(m.endTime))} label="Time" />
          <Stat value={m.place?.name ?? 'To be decided'} label="Where" wide />
        </View>
        {addressLine(m.place) ? (
          <AppText variant="caption" color="rgba(255,255,255,0.65)">{addressLine(m.place)}</AppText>
        ) : null}
      </DarkCard>
    </Pressable>
  );
}

function Stat({ value, label, wide }: { value: string; label: string; wide?: boolean }) {
  return (
    <View style={[styles.stat, wide && styles.wide]}>
      <AppText variant="label" color="#FFFFFF" numberOfLines={2}>{value}</AppText>
      <AppText variant="caption" color="rgba(255,255,255,0.65)">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { gap: 6, paddingRight: 56 },
  eyebrow: { fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 22, lineHeight: 26 },
  stats: { flexDirection: 'row', gap: 20 },
  stat: { gap: 2 },
  wide: { flex: 1 },
});