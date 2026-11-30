import type { GroupInfo } from '@/features/dashboard/types';

/** Flip to true to preview the dashboard after a group has been found. */
export const MOCK_HAS_GROUP = false;

export const MOCK_FIRST_NAME = 'Alex';
export const MOCK_INTERESTS = ['Volunteering', 'Hiking', 'Board games', 'Coffee shops', 'Live music'];

export const MOCK_GROUP: GroupInfo = {
  name: 'Business & Volunteering Crew',
  tags: ['Business', 'Volunteering', 'Coffee shops'],
  avgMatch: 65,
  vibe: 'High-Energy',
  members: [
    { id: 'm1', name: 'Marcus T.', match: 77, color: '#7A1F33' },
    { id: 'm2', name: 'Noah C.', match: 63, color: '#4F5D1F' },
    { id: 'm3', name: 'Grace O.', match: 61, color: '#A8325A' },
    { id: 'm4', name: 'Priya N.', match: 59, color: '#2F7D45' },
  ],
};