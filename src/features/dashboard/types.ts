export type GroupMember = {
  id: string;
  name: string;
  /** Match percentage with the current user (0-100). Omitted when the database has no per-member score. */
  match?: number;
  color: string;
};

export type GroupInfo = {
  name: string;
  tags: string[];
  members: GroupMember[];
  /** Overall match percentage for the user's group, if a recommendation score exists. */
  avgMatch: number | null;
};

/** Everything dashboard sections may need. Add fields here as new sections appear. */
export type DashboardState = {
  firstName: string;
  interests: string[];
  /** null until the user belongs to a group. */
  group: GroupInfo | null;
  /** Index into PROGRESS_STEPS (0 = Match). */
  progressStep: number;
};