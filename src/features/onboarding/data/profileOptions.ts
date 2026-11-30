import type { SegmentOption } from '@/components/ui/SegmentedControl';
import type { SelectOption } from '@/components/ui/SelectField';

/**
 * Options whose stored value is the same text the user sees (id === label).
 * That text is what gets saved in Supabase, so the database stays readable.
 */
const plain = (labels: readonly string[]): readonly SelectOption[] =>
  labels.map((label) => ({ id: label, label }));

/** Add or reorder majors here. */
export const MAJOR_OPTIONS = plain([
  'Undecided',
  'Computer Science',
  'Cybersecurity',
  'Information Technology',
  'Engineering',
  'Business Administration',
  'Architecture & Design',
  'Biology',
  'Health Sciences',
  'Education',
  'Humanities',
]);

/** Add more languages here. */
export const LANGUAGE_OPTIONS = plain([
  'English',
  'Spanish',
  'Chinese',
  'Hindi',
  'Arabic',
  'French',
  'Portuguese',
  'Russian',
  'Korean',
  'Vietnamese',
  'German',
  'Japanese',
  'Other',
]);

/** '' means nothing picked yet. */
export type GenderValue = '' | 'Male' | 'Female' | 'Other';

export const GENDER_OPTIONS: readonly SegmentOption<GenderValue>[] = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
];

export type Housing = 'on-campus' | 'commuter';

/** Not saved anywhere yet; the choice is UI-only for now. */
export const HOUSING_OPTIONS: readonly SegmentOption<Housing>[] = [
  { value: 'on-campus', label: 'On campus' },
  { value: 'commuter', label: 'Commuter' },
];