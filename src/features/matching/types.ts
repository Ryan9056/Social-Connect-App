import type { BigFive } from '@/features/personality/types';

/** interest name -> how much the user cares (1 for now; room for rankings later). */
export type InterestVector = Record<string, number>;

export type MatchUser = {
  id: string;
  name: string;
  personality?: BigFive;
  interests: InterestVector;
};

export type SharedInterest = { name: string; count: number };

export type SuggestedGroup = {
  id: string;
  members: MatchUser[];
  /** 0-1 group score. */
  score: number;
  /** Interests held by most or all members, most common first. */
  shared: SharedInterest[];
};

export type SuggestionResult =
  | { status: 'ok'; groups: SuggestedGroup[] }
  | { status: 'too_few'; poolSize: number }
  | { status: 'none' };