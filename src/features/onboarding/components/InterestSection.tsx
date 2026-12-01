import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';
import { ChipGroup } from '@/features/onboarding/components/ChipGroup';
import type { InterestCategory } from '@/features/onboarding/data/interestOptions';

/** One titled group of interest chips. */
export function InterestSection({
  category,
  selectedIds,
  onToggle,
}: {
  category: InterestCategory;
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <AppText variant="heading">{category.title}</AppText>
        {category.subtitle ? (
          <AppText variant="caption" color={Brand.textMuted}>{category.subtitle}</AppText>
        ) : null}
      </View>
      <ChipGroup options={category.options} selectedIds={selectedIds} onToggle={onToggle} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  heading: { gap: 2 },
});