import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { FormMessage } from '@/components/ui/FormMessage';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { QuestionRow } from '@/features/onboarding/components/QuestionRow';
import { QUICK_QUESTIONS } from '@/features/onboarding/data/quickQuestions';
import { useOnboardingStep } from '@/features/onboarding/hooks/useOnboardingStep';
import { savePersonality } from '@/features/personality/api';
import { scoreTipi } from '@/features/personality/scoring';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

export default function QuickQuestionsStep() {
  const { user } = useAuth();
  const router = useRouter();
  const { fix } = useLocalSearchParams<{ fix?: string }>();
  const { goNext } = useOnboardingStep('quick-questions');
  const { answers, setAnswer, personality, setPersonality } = useOnboarding();
  const { markPersonalitySaved } = useProfile();

  // Opened because this account has no personality scores saved yet.
  const fixing = fix === '1';

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const allAnswered = QUICK_QUESTIONS.every((q) => answers[q.id] !== undefined);

  const handleContinue = async () => {
    // Returning user who already has saved scores can move on without retaking the quiz.
    if (!allAnswered) return goNext();
    if (!user) return;

    setError(undefined);
    setSaving(true);
    const scores = scoreTipi(QUICK_QUESTIONS.map((q) => answers[q.id]));
    const result = await savePersonality(user.id, scores);
    setSaving(false);
    if (!result.ok) {
      setError(`Couldn't save your results: ${result.message}`);
      return;
    }
    setPersonality(scores);
    markPersonalitySaved();
    // Fixing a gap: the entry route sends them on to the dashboard.
    if (fixing) router.replace('/');
    else goNext();
  };

  return (
    <OnboardingScreen
      stepKey="quick-questions"
      title="Ten quick questions"
      subtitle={
        fixing
          ? "We're missing your personality results. Answer these ten questions to continue. I see myself as… (no right answers)"
          : 'I see myself as… Rate how well each pair of words describes you. No right answers.'
      }
      onContinue={handleContinue}
      continueDisabled={!allAnswered && !personality}
      continueLoading={saving}>
      {QUICK_QUESTIONS.map((q) => (
        <QuestionRow
          key={q.id}
          question={q}
          value={answers[q.id]}
          onChange={(value) => setAnswer(q.id, value)}
        />
      ))}
      {error ? <FormMessage>{error}</FormMessage> : null}
    </OnboardingScreen>
  );
}