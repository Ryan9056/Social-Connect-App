import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand, Radius } from '@/constants/brand';

export type FormMessageProps = {
  kind?: 'error' | 'info';
  children: string;
};

/** Banner for form-level feedback (failed login, "check your email", save errors). */
export function FormMessage({ kind = 'error', children }: FormMessageProps) {
  const isError = kind === 'error';
  return (
    <View
      accessibilityRole={isError ? 'alert' : undefined}
      style={[styles.box, isError ? styles.error : styles.info]}>
      <AppText variant="label" color={isError ? Brand.red : Brand.text}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: Radius.sm, paddingHorizontal: 12, paddingVertical: 10 },
  error: { backgroundColor: Brand.redSoft },
  info: { backgroundColor: Brand.surfaceMuted },
});