import { View } from 'react-native';

import type { SectionProps } from '@/features/dashboard/sections/types';
import { GroupRequestCard } from '@/features/groups/components/GroupRequestCard';

/** Group invitations waiting for this person's answer. Shown above everything else. */
export function GroupRequestsSection({ state }: SectionProps) {
  return (
    <View style={{ gap: 12 }}>
      {state.requests.map((r) => (
        <GroupRequestCard key={r.groupId} request={r} onDone={state.refresh} />
      ))}
    </View>
  );
}