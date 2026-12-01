import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/brand';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { ProfileSummaryCard } from '@/features/onboarding/components/ProfileSummaryCard';
import { INTEREST_CATEGORIES } from '@/features/onboarding/data/interestOptions';
import { HOUSING_OPTIONS } from '@/features/onboarding/data/profileOptions';
import type { ProfileSummary } from '@/features/onboarding/types';
import { PersonalityScoresCard } from '@/features/personality/components/PersonalityScoresCard';
import { useOnboarding } from '@/providers/OnboardingProvider';

export default function ReviewStep() {
  const { profile, housing, interestIds, personality } = useOnboarding();

  const summary: ProfileSummary = {
    name: `${profile.firstName} ${profile.lastName}`.trim(),
    major: profile.major,
    housing: HOUSING_OPTIONS.find((h) => h.value === housing)?.label ?? '',
    interestGroups: INTEREST_CATEGORIES.map((c) => ({
      title: c.title,
      labels: c.options.filter((o) => interestIds.includes(o.id)).map((o) => o.label),
    })).filter((g) => g.labels.length > 0),
  };

  return (
    <OnboardingScreen
      stepKey="review"
      title={`Looks good, ${profile.firstName || 'friend'}!`}
      subtitle="We'll match you into a group of about five students."
      continueLabel="Go to my dashboard"
      footnote={
        <AppText variant="caption" color={Brand.textMuted}>
          Your answers are only used for matching. You can edit or delete them any time from your profile.
        </AppText>
      }>
      <ProfileSummaryCard profile={summary} />
      <PersonalityScoresCard scores={personality} />
    </OnboardingScreen>
  );
}