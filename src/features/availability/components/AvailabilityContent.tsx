import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Brand, Radius } from '@/constants/brand';
import { ACTIVITY_IDEAS_HREF, HOME_HREF } from '@/constants/routes';
import { GroupOverlap } from '@/features/availability/components/GroupOverlap';
import { MyTimes } from '@/features/availability/components/MyTimes';
import { useAvailability } from '@/features/availability/hooks/useAvailability';

type Tab = 'mine' | 'group';

const TABS = [
  { value: 'mine', label: 'My times' },
  { value: 'group', label: 'Group overlap' },
] as const;

/** Availability for an active group: pick your times, see the group's overlap, then move on. */
export function AvailabilityContent({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('mine');
  const { mine, change, loaded, members, saveState, error, retry } = useAvailability(groupId);

  // The overlap always uses my latest local picks, so it updates instantly.
  const everyone = members.map((m) => {
    if (!m.isMe) return m;
    return { ...m, slots: mine, added: mine.some(Boolean) };
  });

  return (
    <View style={styles.wrap}>
      {saveState === 'saved' ? (
        <View style={styles.toast} pointerEvents="none">
          <AppText variant="label" color={Brand.textOnRed}>Availability saved ✓</AppText>
        </View>
      ) : null}

      <AppText color={Brand.textMuted}>
        {tab === 'mine'
          ? 'Tap or drag to mark when you’re free this week.'
          : 'Darker = more of your group is free. Outlined = best slot.'}
      </AppText>

      <SegmentedControl options={TABS} value={tab} onChange={setTab} />

      {!loaded ? (
        <ActivityIndicator color={Brand.red} style={styles.loading} />
      ) : tab === 'mine' ? (
        <MyTimes slots={mine} onChange={change} saveState={saveState} error={error} onRetry={retry} />
      ) : (
        <GroupOverlap members={everyone} />
      )}

      <View style={styles.buttons}>
        {/* Activity ideas isn't built yet, so this does nothing for now. */}
        <Button label="See activity ideas" onPress={() => router.push(ACTIVITY_IDEAS_HREF)} />
        <Button label="Back to dashboard" variant="secondary" onPress={() => router.navigate(HOME_HREF)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  toast: {
    position: 'absolute',
    top: -6,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: Brand.black,
    borderRadius: Radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  loading: { marginTop: 40 },
  buttons: { gap: 10, marginTop: 4 },
});