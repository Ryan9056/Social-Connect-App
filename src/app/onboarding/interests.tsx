import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/ui/AppText';
import { FormMessage } from '@/components/ui/FormMessage';
import { Brand } from '@/constants/brand';
import { saveInterests } from '@/features/interests/api';
import { InterestSection } from '@/features/onboarding/components/InterestSection';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { INTEREST_CATEGORIES, MIN_INTERESTS } from '@/features/onboarding/data/interestOptions';
import { useOnboardingStep } from '@/features/onboarding/hooks/useOnboardingStep';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

export default function InterestsStep() {
  const { user } = useAuth();
  const router = useRouter();
  const { fix } = useLocalSearchParams<{ fix?: string }>();
  const { goNext } = useOnboardingStep('interests');
  const { interestIds, toggleInterest } = useOnboarding();
  const { markInterestsSaved } = useProfile();

  // Opened because the account has fewer than MIN_INTERESTS saved (not first-time setup).
  const fixing = fix === '1';
  const remaining = Math.max(0, MIN_INTERESTS - interestIds.length);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const handleContinue = async () => {
    if (!user || interestIds.length < MIN_INTERESTS) return;
    setError(undefined);
    setSaving(true);
    const result = await saveInterests(user.id, interestIds);
    setSaving(false);
    if (!result.ok) {
      setError(`Couldn't save your interests: ${result.message}`);
      return;
    }
    markInterestsSaved(interestIds.length);
    // Fixing a gap: let the entry route decide what is next (personality questions or the dashboard).
    if (fixing) router.replace('/');
    else goNext();
  };

  return (
    <OnboardingScreen
      stepKey="interests"
      title={'What are you\ninto?'}
      subtitle={
        fixing
          ? `Add more interests so we can find you a better group. Pick at least ${MIN_INTERESTS}.`
          : `Pick at least ${MIN_INTERESTS}. These matter most for matching.`
      }
      onContinue={handleContinue}
      continueDisabled={interestIds.length < MIN_INTERESTS}
      continueLoading={saving}>
      {INTEREST_CATEGORIES.map((category) => (
        <InterestSection
          key={category.id}
          category={category}
          selectedIds={interestIds}
          onToggle={toggleInterest}
        />
      ))}
      {remaining > 0 ? (
        <AppText variant="caption" color={Brand.textMuted}>
          {`${interestIds.length} selected. Pick ${remaining} more to continue.`}
        </AppText>
      ) : null}
      {error ? <FormMessage>{error}</FormMessage> : null}
    </OnboardingScreen>
  );
}