import { useRouter } from 'expo-router';
import { useState } from 'react';

import { FormMessage } from '@/components/ui/FormMessage';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { useOnboardingStep } from '@/features/onboarding/hooks/useOnboardingStep';
import { ProfileFormFields } from '@/features/profile/components/ProfileFormFields';
import type { ProfileField } from '@/features/profile/types';
import { missingFields, validateProfile, type ProfileErrors } from '@/features/profile/validation';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

const NEW_ACCOUNT_SUBTITLE =
  "Takes about a minute. We'll use it to find people you'll actually click with.";
const FIX_SUBTITLE = 'A few details are missing from your account. Fill them in to continue.';

export default function ProfileStep() {
  const router = useRouter();
  const { goNext } = useOnboardingStep('profile');
  const { profile, setProfileField, housing, setHousing } = useOnboarding();
  const { save, isNewAccount } = useProfile();

  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const change = (field: ProfileField) => (value: string) => {
    setProfileField(field, value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleContinue = async () => {
    const found = validateProfile(profile);
    setErrors(found);
    setFormError(undefined);
    if (Object.keys(found).length > 0) return;

    const wasNewAccount = isNewAccount; // read before saving changes it
    setSaving(true);
    const result = await save(profile);
    setSaving(false);

    if (!result.ok) {
      if (result.field) setErrors({ [result.field]: result.message });
      else setFormError(`Couldn't save your profile: ${result.message}`);
      return;
    }

    // First time through: keep going with the rest of setup.
    // Returning user who just filled in missing details: the entry route checks what, if anything,
    // is still missing (interests, personality) and otherwise opens the dashboard.
    if (wasNewAccount) goNext();
    else router.replace('/');
  };

  return (
    <OnboardingScreen
      stepKey="profile"
      title={"Let's set up\nyour profile"}
      subtitle={isNewAccount ? NEW_ACCOUNT_SUBTITLE : FIX_SUBTITLE}
      onContinue={handleContinue}
      continueDisabled={missingFields(profile).length > 0}
      continueLoading={saving}>
      <ProfileFormFields
        values={profile}
        errors={errors}
        onChange={change}
        housing={housing}
        onHousingChange={setHousing}
      />

      {formError ? <FormMessage>{formError}</FormMessage> : null}
    </OnboardingScreen>
  );
}