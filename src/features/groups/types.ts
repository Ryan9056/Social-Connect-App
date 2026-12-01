export type GroupMemberStatus = {
  id: string;
  name: string;
  accepted: boolean;
  role: 'owner' | 'member' | string;
};

/** A pending invitation to join a group, as shown on the request card. */
export type GroupRequest = {
  groupId: string;
  name: string;
  /** Group match percentage (0-100), when known. */
  score: number | null;
  interests: string[];
  members: GroupMemberStatus[];
};