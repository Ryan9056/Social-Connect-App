import { View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { StepTracker } from '@/components/ui/StepTracker';
import { PROGRESS_STEPS } from '@/features/dashboard/data/progressSteps';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function ProgressSection({ state }: SectionProps) {
  // After matching, the first step reads "Matched" instead of "Match".
  const steps = PROGRESS_STEPS.map((s, i) =>
    i === 0 && state.progressStep > 0 ? { ...s, label: 'Matched' } : s,
  );
  return (
    <View style={{ gap: 10 }}>
      <SectionLabel title="Progress" />
      <Card>
        <StepTracker steps={steps} current={state.progressStep} />
      </Card>
    </View>
  );
}