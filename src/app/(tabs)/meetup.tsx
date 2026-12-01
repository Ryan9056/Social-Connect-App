import { useRouter } from 'expo-router';

import { TabScreen } from '@/components/layout/TabScreen';
import { EmptyState } from '@/components/ui/EmptyState';
import { ACTIVITY_IDEAS_HREF } from '@/constants/routes';
import { FindGroupPrompt } from '@/features/dashboard/components/FindGroupPrompt';
import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';
import { MeetupView } from '@/features/meetups/components/MeetupView';

export default function MeetupTab() {
  const router = useRouter();
  const { group, meetup, refresh } = useDashboardState();

  return (
    <TabScreen title="Meetup">
      {!group ? (
        <FindGroupPrompt
          glyph="📍"
          title="Meetups start with a group"
          message="Find your group first, then you can plan where and when to meet."
        />
      ) : group.status !== 'active' ? (
        <EmptyState
          glyph="📍"
          title="Waiting for your group"
          message="You can plan a meetup as soon as everyone has accepted."
        />
      ) : meetup ? (
        <MeetupView meetup={meetup} onChanged={refresh} />
      ) : (
        <EmptyState
          glyph="📍"
          title="No meetup planned yet"
          message="Pick an activity and we'll ask everyone in your group if they're in."
          actionLabel="See activity ideas"
          onActionPress={() => router.push(ACTIVITY_IDEAS_HREF)}
        />
      )}
    </TabScreen>
  );
}