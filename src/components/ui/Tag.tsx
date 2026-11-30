import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand, Radius } from '@/constants/brand';

/** Small read-only pill. `tone="dark"` is for use on black cards. */
export function Tag({ label, tone = 'soft' }: { label: string; tone?: 'soft' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <View style={[styles.tag, dark && styles.dark]}>
      <AppText variant="caption" color={dark ? Brand.textOnRed : Brand.red} style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: Brand.redSoft,
  },
  dark: { backgroundColor: 'rgba(255,255,255,0.14)' },
  text: { fontWeight: '700' },
});