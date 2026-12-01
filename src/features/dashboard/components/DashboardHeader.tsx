import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Logo } from '@/components/ui/Logo';
import { Brand } from '@/constants/brand';

export function DashboardHeader({ firstName }: { firstName: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Logo width={44} />
        <AppText variant="display" style={styles.title}>{firstName ? `Hey, ${firstName} 👋` : 'Hey there 👋'}</AppText>
        <AppText color={Brand.textMuted}>Here's where things stand.</AppText>
      </View>
      <Avatar name={firstName || '?'} size={42} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  text: { flex: 1, gap: 6 },
  title: { fontSize: 28 },
});