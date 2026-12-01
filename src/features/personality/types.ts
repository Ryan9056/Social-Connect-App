/** The five Big Five traits, each on the TIPI's 1-7 scale (half points possible). */
export type BigFive = {
  extraversion: number;
  agreeableness: number;
  conscientiousness: number;
  emotionalStability: number; // inverse of neuroticism
  openness: number;
};

export type TraitKey = keyof BigFive;