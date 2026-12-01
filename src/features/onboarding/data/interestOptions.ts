import { ACADEMIC_OPTIONS } from '@/features/onboarding/data/academicOptions';
import type { ChipOption } from '@/features/onboarding/types';

export type InterestCategory = {
  id: string;
  title: string;
  subtitle?: string;
  options: readonly ChipOption[];
};

/** Fewest interests a person must pick on the interests page. */
export const MIN_INTERESTS = 3;

/**
 * The interests page renders one section per category, in this order.
 * To add an interest: add a chip to a category. To add a section: add a category.
 * Chip ids must be unique across ALL categories. A chip's label is the name stored in the
 * database's `interest` table, so every label needs a matching row there (see the seed SQL).
 */
export const INTEREST_CATEGORIES: readonly InterestCategory[] = [
  {
    id: 'academic',
    title: 'Academic',
    subtitle: 'What you study or geek out about.',
    options: ACADEMIC_OPTIONS,
  },
  {
    id: 'activities',
    title: 'Activities',
    subtitle: 'Things you like to do.',
    options: [
      { id: 'soccer', label: 'Soccer' },
      { id: 'pickup-sports', label: 'Pickup sports' },
      { id: 'gym-lifting', label: 'Gym & lifting' },
      { id: 'running', label: 'Running' },
      { id: 'hiking', label: 'Hiking' },
      { id: 'board-games', label: 'Board games' },
      { id: 'video-games', label: 'Video games' },
      { id: 'playing-music', label: 'Playing music' },
      { id: 'photography', label: 'Photography' },
      { id: 'cooking', label: 'Cooking' },
      { id: 'art-drawing', label: 'Art & drawing' },
    ],
  },
  {
    id: 'general',
    title: 'General',
    subtitle: 'Everything else that makes you, you.',
    options: [
      { id: 'live-music', label: 'Live music' },
      { id: 'coffee-shops', label: 'Coffee shops' },
      { id: 'anime', label: 'Anime' },
      { id: 'reading', label: 'Reading' },
      { id: 'movies', label: 'Movies' },
      { id: 'volunteering', label: 'Volunteering' },
      { id: 'study-groups', label: 'Study groups' },
    ],
  },
];

/** Every interest across all categories (for lookups by id or label). */
export const INTEREST_OPTIONS: readonly ChipOption[] = INTEREST_CATEGORIES.flatMap((c) => c.options);