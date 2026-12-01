/** Tunable knobs for the matching feature. Change numbers here, nowhere else. */
export const MATCHING = {
  /** Fewer eligible users than this → "we couldn't find a group at this time". */
  MIN_POOL_SIZE: 20,
  /** People per suggested group, including the current user. */
  GROUP_SIZE: 5,
  /** How many suggestions to show at most. */
  GROUP_COUNT: 5,
  /** A group must score at least this (0-1) to be shown. Starting guess; tune with real data. */
  MIN_SCORE: 0.5,
  /** An interest counts as "shared" when at least this fraction of the group has it. */
  SHARED_INTEREST_FRACTION: 0.6,
  /** Two suggestions may share at most this many people besides the current user. */
  MAX_OVERLAP: 2,
  /** Only the closest N other users are considered per search (keeps it fast). */
  CANDIDATE_CAP: 60,
  /** Searching animation never shows for less than this, so it doesn't flash. */
  MIN_SEARCH_MS: 3600,
} as const;