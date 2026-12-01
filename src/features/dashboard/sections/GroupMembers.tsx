import { View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { MemberRow } from '@/features/dashboard/components/MemberRow';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function GroupMembers({ state }: SectionProps) {
  if (!state.group) return null;
  return (
    <View style={{ gap: 10 }}>
      <SectionLabel title={state.group.status === 'forming' ? 'Members' : 'Your group'} />
      <Card>
        {state.group.members.map((m) => <MemberRow key={m.id} member={m} />)}
      </Card>
    </View>
  );
}