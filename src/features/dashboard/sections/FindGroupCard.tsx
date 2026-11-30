import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvatarStack } from '@/components/ui/AvatarStack';
import { Button } from '@/components/ui/Button';
import { DarkCard } from '@/components/ui/DarkCard';
import { FINDING_GROUP_HREF } from '@/constants/routes';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function FindGroupCard(_: SectionProps) {
  const router = useRouter();
  return (
    <DarkCard>
      <View style={styles.text}>
        <AppText variant="caption" color="rgba(255,255,255,0.65)" style={styles.eyebrow}>YOUR GROUP</AppText>
        <AppText variant="heading" color="#FFFFFF" style={styles.title}>No group yet</AppText>
        <AppText color="rgba(255,255,255,0.75)">
          We'll match you with people who share your interests and vibe.
        </AppText>
      </View>
      <AvatarStack placeholders={5} />
      <Button label="Find my group" onPress={() => router.push(FINDING_GROUP_HREF)} />
    </DarkCard>
  );
}

const styles = StyleSheet.create({
  text: { gap: 6, paddingRight: 56 },
  eyebrow: { fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 24, lineHeight: 28 },
});