import { useRouter } from 'expo-router';

import {
  AFTER_ONBOARDING_HREF,
  ONBOARDING_STEPS,
  type OnboardingStepKey,
} from '@/features/onboarding/data/steps';

/**
 * Navigation helpers for one onboarding step.
 * `goNext` is where per-step validation / saving will plug in later.
 */
export function useOnboardingStep(key: OnboardingStepKey) {
  const router = useRouter();
  const index = ONBOARDING_STEPS.findIndex((s) => s.key === key);
  const next = ONBOARDING_STEPS[index + 1];

  return {
    step: index + 1,
    total: ONBOARDING_STEPS.length,
    // The last step replaces the stack so Back from the dashboard can't re-enter onboarding.
    goNext: () => (next ? router.push(next.href) : router.replace(AFTER_ONBOARDING_HREF)),
    goBack: () => router.back(),
    /** False on the first screen after login, where there is nothing to go back to. */
    canGoBack: router.canGoBack(),
  };
}