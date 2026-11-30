import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Logo } from '@/components/ui/Logo';
import { Brand } from '@/constants/brand';

/** Full-screen spinner shown while the session / profile check runs. */
export function LoadingScreen() {
  return (
    <View style={styles.screen}>
      <Logo width={72} />
      <ActivityIndicator color={Brand.red} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    backgroundColor: Brand.background,
  },
});