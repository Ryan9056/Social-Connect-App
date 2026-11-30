import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function InterestsSection({ state }: SectionProps) {
  return (
    <View style={{ gap: 10 }}>
      {/* TODO: Edit will reopen the interests screen once editing is supported. */}
      <SectionLabel title="Your interests" actionLabel="Edit" />
      <Card style={styles.tags}>
        {state.interests.map((t) => <Tag key={t} label={t} />)}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({ tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });