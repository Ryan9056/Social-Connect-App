export type Place = {
  name: string;
  street: string | null;
  zip: string | null;
  city: string | null;
  state: string | null;
};

/** One recommendable activity from the `activity_idea` table. */
export type ActivityIdea = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  cost: number;
  indoor: boolean;
  /** Suggested window, 24h clock. */
  earliestHour: number;
  latestHour: number;
  interests: string[];
  place: Place;
};

export type Rsvp = 'pending' | 'going' | 'not_going' | 'maybe';

export type MeetupMember = {
  id: string;
  name: string;
  rsvp: Rsvp;
  isMe: boolean;
  /** This person suggested the meetup. */
  suggested: boolean;
};

/** The group's current meetup: waiting for everyone to say yes, or confirmed. */
export type Meetup = {
  id: string;
  groupId: string;
  groupName: string;
  name: string;
  description: string | null;
  status: 'pending' | 'confirmed';
  /** 0 = Monday ... 6 = Sunday. Days only for now; there is no calendar date in the app. */
  day: number;
  /** 'HH:MM', 24h. */
  startTime: string;
  endTime: string;
  cost: number;
  suggestedBy: string;
  place: Place | null;
  interests: string[];
  members: MeetupMember[];
};