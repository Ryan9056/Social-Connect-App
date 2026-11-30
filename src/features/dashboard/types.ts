export type GroupMember = {
  id: string;
  name: string;
  /** Match percentage with the current user (0-100). */
  match: number;
  color: string;
};

export type GroupInfo = {
  name: string;
  tags: string[];
  members: GroupMember[];
  avgMatch: number;
  vibe: string;
};

/** Everything dashboard sections may need. Add fields here as new sections appear. */
export type DashboardState = {
  firstName: string;
  interests: string[];
  /** null until the user has been matched. */
  group: GroupInfo | null;
  /** Index into PROGRESS_STEPS (0 = Match). */
  progressStep: number;
};