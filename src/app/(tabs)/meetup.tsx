import { TabScreen } from '@/components/layout/TabScreen';
import { EmptyState } from '@/components/ui/EmptyState';
import { FindGroupPrompt } from '@/features/dashboard/components/FindGroupPrompt';
import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';

export default function MeetupTab() {
  const { group } = useDashboardState();
  return (
    <TabScreen title="Meetup">
      {group ? (
        <EmptyState glyph="📍" title="Meetups coming soon" message="Proposed meetups for your group will show up here." />
      ) : (
        <FindGroupPrompt
          glyph="📍"
          title="Meetups start with a group"
          message="Find your group first, then you can plan where and when to meet."
        />
      )}
    </TabScreen>
  );
}