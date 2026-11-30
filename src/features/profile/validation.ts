import { PROFILE_FIELDS, type ProfileField, type ProfileValues } from '@/features/profile/types';

export type ProfileErrors = Partial<Record<ProfileField, string>>;

/** Fields that are empty. This is the check that runs against the database on every login. */
export function missingFields(values: ProfileValues): ProfileField[] {
  return PROFILE_FIELDS.filter((field) => !values[field].trim());
}

/** Format checks, run when the user presses Continue. Returns {} when everything is valid. */
export function validateProfile(values: ProfileValues): ProfileErrors {
  const errors: ProfileErrors = {};

  const username = values.username.trim();
  if (username.length < 3 || username.length > 20) {
    errors.username = 'Use 3 to 20 characters.';
  } else if (!/^[A-Za-z0-9_.]+$/.test(username)) {
    errors.username = 'Letters, numbers, underscores and periods only.';
  }

  if (!values.firstName.trim()) errors.firstName = 'Required.';
  if (!values.lastName.trim()) errors.lastName = 'Required.';

  const phoneDigits = values.phone.replace(/\D/g, '');
  if (!/^[0-9+()\-.\s]+$/.test(values.phone.trim()) || phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid phone number.';
  }

  return errors;
}