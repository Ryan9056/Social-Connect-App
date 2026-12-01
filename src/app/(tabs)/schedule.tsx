import { TabScreen } from '@/components/layout/TabScreen';
import { EmptyState } from '@/components/ui/EmptyState';
import { AvailabilityContent } from '@/features/availability/components/AvailabilityContent';
import { FindGroupPrompt } from '@/features/dashboard/components/FindGroupPrompt';
import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';

export default function ScheduleTab() {
  const { group } = useDashboardState();

  if (group?.status === 'active') {
    return (
      <TabScreen title="Availability">
        <AvailabilityContent groupId={group.id} />
      </TabScreen>
    );
  }

  return (
    <TabScreen title="Schedule">
      {group ? (
        <EmptyState
          glyph="🗓️"
          title="Waiting for your group"
          message="You can add your availability as soon as everyone has accepted."
        />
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