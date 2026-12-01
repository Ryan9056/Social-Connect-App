import { AvailabilityCta } from '@/features/dashboard/sections/AvailabilityCta';
import { FindGroupCard } from '@/features/dashboard/sections/FindGroupCard';
import { GroupCard } from '@/features/dashboard/sections/GroupCard';
import { GroupMembers } from '@/features/dashboard/sections/GroupMembers';
import { GroupRequestsSection } from '@/features/dashboard/sections/GroupRequestsSection';
import { InterestsSection } from '@/features/dashboard/sections/InterestsSection';
import { ProgressSection } from '@/features/dashboard/sections/ProgressSection';
import type { DashboardSection } from '@/features/dashboard/sections/types';
import { MeetupRequestSection } from '@/features/meetups/sections/MeetupRequestSection';
import { MeetupSection } from '@/features/meetups/sections/MeetupSection';

/**
 * The dashboard is just this list, top to bottom. To add a section:
 * build a component taking { state }, then add one entry here with its visibility rule.
 */
export const DASHBOARD_SECTIONS: readonly DashboardSection[] = [
  { id: 'group-requests', isVisible: (s) => !s.group && s.requests.length > 0, Component: GroupRequestsSection },
  { id: 'find-group', isVisible: (s) => !s.group && s.requests.length === 0, Component: FindGroupCard },
  {
    id: 'meetup-request',
    isVisible: (s) => s.meetup?.status === 'pending' && s.meetup.members.some((m) => m.isMe && m.rsvp === 'pending'),
    Component: MeetupRequestSection,
  },
  { id: 'group-card', isVisible: (s) => !!s.group, Component: GroupCard },
  { id: 'meetup', isVisible: (s) => s.meetup?.status === 'confirmed', Component: MeetupSection },
  { id: 'availability', isVisible: (s) => s.group?.status === 'active', Component: AvailabilityCta },
  { id: 'progress', isVisible: () => true, Component: ProgressSection },
  { id: 'group-members', isVisible: (s) => !!s.group, Component: GroupMembers },
  { id: 'interests', isVisible: (s) => !s.group, Component: InterestsSection },
];