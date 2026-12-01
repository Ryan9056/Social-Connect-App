export type ChipOption = { id: string; label: string };

export type ScaleQuestion = { id: string; text: string };

export type ProfileSummary = {
  name: string;
  major: string;
  housing: string;
  /** Picked interests, grouped by category title (empty groups are skipped). */
  interestGroups: { title: string; labels: string[] }[];
};