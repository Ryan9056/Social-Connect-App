import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { EDIT_INTERESTS_HREF } from '@/constants/routes';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function InterestsSection({ state }: SectionProps) {
  const router = useRouter();
  return (
    <View style={{ gap: 10 }}>
      <SectionLabel
        title="Your interests"
        actionLabel="Edit"
        onActionPress={() => router.push(EDIT_INTERESTS_HREF)}
      />
      <Card style={styles.tags}>
        {state.interests.length > 0 ? (
          state.interests.map((t) => <Tag key={t} label={t} />)
        ) : (
          <AppText color={Brand.textMuted}>No interests yet. Tap Edit to add some.</AppText>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({ tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });