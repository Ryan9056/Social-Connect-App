import { StyleSheet, View } from 'react-native';

import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import {
    GENDER_OPTIONS,
    HOUSING_OPTIONS,
    LANGUAGE_OPTIONS,
    MAJOR_OPTIONS,
    type GenderValue,
    type Housing,
} from '@/features/onboarding/data/profileOptions';
import type { ProfileField, ProfileValues } from '@/features/profile/types';
import type { ProfileErrors } from '@/features/profile/validation';

export type ProfileFormFieldsProps = {
  values: ProfileValues;
  errors: ProfileErrors;
  onChange: (field: ProfileField) => (value: string) => void;
  /** Pass both to show the (UI-only) housing control. */
  housing?: Housing;
  onHousingChange?: (value: Housing) => void;
};

/** The profile form fields, shared by the onboarding profile step and the edit-profile screen. */
export function ProfileFormFields({ values, errors, onChange, housing, onHousingChange }: ProfileFormFieldsProps) {
  return (
    <>
      <TextField
        label="Username"
        placeholder="Pick a username"
        value={values.username}
        onChangeText={onChange('username')}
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
            value={values.firstName}
            onChangeText={onChange('firstName')}
            error={errors.firstName}
            autoCapitalize="words"
            textContentType="givenName"
          />
        </View>
        <View style={styles.half}>
          <TextField
            label="Last name"
            placeholder="Last name"
            value={values.lastName}
            onChangeText={onChange('lastName')}
            error={errors.lastName}
            autoCapitalize="words"
            textContentType="familyName"
          />
        </View>
      </View>

      <SegmentedControl<GenderValue>
        label="Gender"
        options={GENDER_OPTIONS}
        value={values.gender as GenderValue}
        onChange={onChange('gender')}
      />

      <SelectField
        label="Preferred language"
        options={LANGUAGE_OPTIONS}
        value={values.language}
        onChange={onChange('language')}
      />

      <TextField
        label="Phone number"
        placeholder="(555) 123-4567"
        value={values.phone}
        onChangeText={onChange('phone')}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
      />

      <SelectField label="Major" options={MAJOR_OPTIONS} value={values.major} onChange={onChange('major')} />

      {housing && onHousingChange ? (
        // UI-only for now: not saved anywhere yet.
        <SegmentedControl
          label="Where do you live?"
          options={HOUSING_OPTIONS}
          value={housing}
          onChange={onHousingChange}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});