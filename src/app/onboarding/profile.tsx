import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FormMessage } from '@/components/ui/FormMessage';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { HOME_HREF } from '@/constants/routes';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import {
  GENDER_OPTIONS,
  HOUSING_OPTIONS,
  LANGUAGE_OPTIONS,
  MAJOR_OPTIONS,
  type GenderValue,
} from '@/features/onboarding/data/profileOptions';
import { useOnboardingStep } from '@/features/onboarding/hooks/useOnboardingStep';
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
    // Returning user who just filled in missing details: straight to find a group.
    // First time through: keep going with the rest of setup.
    // Returning user who just filled in missing details: straight to the dashboard.
    if (wasNewAccount) goNext();
    else router.replace(HOME_HREF);
  };

  return (
    <OnboardingScreen
      stepKey="profile"
      title={"Let's set up\nyour profile"}
      subtitle={isNewAccount ? NEW_ACCOUNT_SUBTITLE : FIX_SUBTITLE}
      onContinue={handleContinue}
      continueDisabled={missingFields(profile).length > 0}
      continueLoading={saving}>
      <TextField
        label="Username"
        placeholder="Pick a username"
        value={profile.username}
        onChangeText={change('username')}
        error={errors.username}
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="username"
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <TextField
            label="First name"
            placeholder="First name"
            value={profile.firstName}
            onChangeText={change('firstName')}
            error={errors.firstName}
            autoCapitalize="words"
            textContentType="givenName"
          />
        </View>
        <View style={styles.half}>
          <TextField
            label="Last name"
            placeholder="Last name"
            value={profile.lastName}
            onChangeText={change('lastName')}
            error={errors.lastName}
            autoCapitalize="words"
            textContentType="familyName"
          />
        </View>
      </View>

      <SegmentedControl<GenderValue>
        label="Gender"
        options={GENDER_OPTIONS}
        value={profile.gender as GenderValue}
        onChange={change('gender')}
      />

      <SelectField
        label="Preferred language"
        options={LANGUAGE_OPTIONS}
        value={profile.language}
        onChange={change('language')}
      />

      <TextField
        label="Phone number"
        placeholder="(555) 123-4567"
        value={profile.phone}
        onChangeText={change('phone')}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
      />

      <SelectField label="Major" options={MAJOR_OPTIONS} value={profile.major} onChange={change('major')} />

      {/* UI-only for now: not saved anywhere yet. */}
      <SegmentedControl
        label="Where do you live?"
        options={HOUSING_OPTIONS}
        value={housing}
        onChange={setHousing}
      />

      {formError ? <FormMessage>{formError}</FormMessage> : null}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});