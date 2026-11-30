import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Logo } from '@/components/ui/Logo';

/** Shared frame for tab pages: logo + title header, safe area on top only. */
export function TabScreen({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Logo width={44} />
        {title ? <AppText variant="display" style={styles.title}>{title}</AppText> : null}
      </View>
      <View style={styles.body}>{children}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10, marginBottom: 16 },
  title: { fontSize: 28 },
  body: { gap: 16 },
});