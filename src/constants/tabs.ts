import type { TabIconName } from '@/components/navigation/TabIcon';

/** One list drives the tab bar. Add a tab: add an entry here + a file in app/(tabs)/. */
export const TABS = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'schedule', title: 'Schedule', icon: 'calendar' },
  { name: 'meetup', title: 'Meetup', icon: 'people' },
  { name: 'chat', title: 'Chat', icon: 'chat' },
  { name: 'me', title: 'Me', icon: 'person' },
] as const satisfies readonly { name: string; title: string; icon: TabIconName }[];