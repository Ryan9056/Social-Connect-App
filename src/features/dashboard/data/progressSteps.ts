import type { TrackerStep } from '@/components/ui/StepTracker';

/** Journey shown in the PROGRESS card. Edit this list to change the stepper. */
export const PROGRESS_STEPS: readonly TrackerStep[] = [
  { key: 'match', label: 'Match' },
  { key: 'availability', label: 'Availability' },
  { key: 'plan', label: 'Plan' },
  { key: 'meetup', label: 'Meet up' },
  { key: 'feedback', label: 'Feedback' },
];