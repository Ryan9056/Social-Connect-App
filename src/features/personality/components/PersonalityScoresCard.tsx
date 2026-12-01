import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Brand, Radius } from '@/constants/brand';
import { TRAITS } from '@/features/personality/data/traits';
import type { BigFive } from '@/features/personality/types';

/** The five personality scores as labelled bars (scores are on the TIPI's 1-7 scale). */
export function PersonalityScoresCard({ scores }: { scores: BigFive | null }) {
  return (
    <Card style={styles.card}>
      <AppText variant="caption" color={Brand.textMuted} style={styles.sectionLabel}>
        YOUR PERSONALITY
      </AppText>

      {scores ? (
        TRAITS.map((t) => {
          const value = scores[t.key];
          return (
            <View key={t.key} style={styles.trait}>
              <View style={styles.top}>
                <AppText variant="label">{t.label}</AppText>
                <AppText variant="label" color={Brand.red}>
                  {value.toFixed(1)} / 7
                </AppText>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${((value - 1) / 6) * 100}%` }]} />
              </View>
              <View style={styles.top}>
                <AppText variant="caption" color={Brand.textMuted}>{t.low}</AppText>
                <AppText variant="caption" color={Brand.textMuted}>{t.high}</AppText>
              </View>
            </View>
          );
        })
      ) : (
        <AppText color={Brand.textMuted}>Answer the ten quick questions to see your scores.</AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  sectionLabel: { fontWeight: '700', letterSpacing: 0.6 },
  trait: { gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: Radius.pill, backgroundColor: Brand.track, overflow: 'hidden' },
  fill: { height: 8, borderRadius: Radius.pill, backgroundColor: Brand.red },
});