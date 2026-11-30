/** The profile fields collected on the "Let's set up your profile" page. */
export const PROFILE_FIELDS = [
  'username',
  'firstName',
  'lastName',
  'gender',
  'language',
  'phone',
  'major',
] as const;

export type ProfileField = (typeof PROFILE_FIELDS)[number];

/** All values are plain strings; an empty string means "not filled in". */
export type ProfileValues = Record<ProfileField, string>;

export const EMPTY_PROFILE: ProfileValues = {
  username: '',
  firstName: '',
  lastName: '',
  gender: '',
  language: '',
  phone: '',
  major: '',
};

/** What the database currently holds for the signed-in user. */
export type SavedProfile = {
  /** A row exists in `person` for this user. */
  hasPerson: boolean;
  /** A row exists in `profile` for this user. */
  hasProfile: boolean;
  values: ProfileValues;
};