import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { Brand } from '@/constants/brand';

/** Frame for "edit something" screens: back button, title, content, Save button. */
export function EditScreen({
  title,
  subtitle,
  children,
  onSave,
  saveDisabled,
  saving,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onSave: () => void;
  saveDisabled?: boolean;
  saving?: boolean;
}) {
  const router = useRouter();
  return (
    <Screen>
      <View style={styles.header}>
        <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
      <View style={styles.titleBlock}>
        <AppText variant="display">{title}</AppText>
        {subtitle ? <AppText color={Brand.textMuted}>{subtitle}</AppText> : null}
      </View>
      <View style={styles.body}>{children}</View>
      <View style={styles.footer}>
        <Button label="Save" onPress={onSave} disabled={saveDisabled} loading={saving} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 20 },
  titleBlock: { gap: 8, marginBottom: 20 },
  body: { gap: 16 },
  footer: { marginTop: 24 },
});