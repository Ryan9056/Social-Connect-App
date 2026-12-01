import type { GroupRequest } from '@/features/groups/types';
import type { Meetup } from '@/features/meetups/types';

export type GroupMember = {
  id: string;
  name: string;
  /** Has this person accepted the group request yet? */
  status: 'accepted' | 'pending';
  /** Match percentage with the current user (0-100). Omitted when the database has no per-member score. */
  match?: number;
  color: string;
};

export type GroupInfo = {
  id: string;
  name: string;
  /** forming = waiting for everyone to accept, active = everyone accepted. */
  status: 'forming' | 'active';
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
  /** Group invitations waiting for this user's answer. */
  requests: GroupRequest[];
  /** The group's current meetup (waiting for everyone, or confirmed). null when there isn't one. */
  meetup: Meetup | null;
  /** Re-reads the group and requests now (call after accepting / declining). */
  refresh: () => void;
  /** Index into PROGRESS_STEPS (0 = Match). */
  progressStep: number;
};