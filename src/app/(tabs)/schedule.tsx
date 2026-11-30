import { TabScreen } from '@/components/layout/TabScreen';
import { EmptyState } from '@/components/ui/EmptyState';
import { FindGroupPrompt } from '@/features/dashboard/components/FindGroupPrompt';
import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';

export default function ScheduleTab() {
  const { group } = useDashboardState();
  return (
    <TabScreen title="Schedule">
      {group ? (
        <EmptyState glyph="🗓️" title="Schedule coming soon" message="Your group's availability will show up here." />
      ) : (
        <FindGroupPrompt
          glyph="🗓️"
          title="Find a group to plan your week"
          message="Once you're matched, you'll add your availability and see when your group can meet."
        />
      )}
    </TabScreen>
  );
}