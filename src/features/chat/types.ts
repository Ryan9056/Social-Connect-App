export type ChatMember = { id: string; name: string };

/** One row of the chat list. */
export type ChatSummary = {
  id: string; // the group id
  name: string;
  /** active = the person's current group; archived = a group that has ended. */
  status: 'active' | 'archived';
  lastMessage: string | null;
  lastSenderId: string | null;
  lastAt: string | null;
  /** Last message time, or when the group was created if nobody has written yet. */
  sortAt: string;
  members: ChatMember[];
};

export type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  sentAt: string;
  /** Only set on messages this device is still sending / failed to send. */
  state?: 'sending' | 'failed';
};