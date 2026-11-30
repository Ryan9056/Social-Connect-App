import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { DashboardHeader } from '@/features/dashboard/components/DashboardHeader';
import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';
import { DASHBOARD_SECTIONS } from '@/features/dashboard/sections/registry';

export function DashboardScreen() {
  const state = useDashboardState();
  return (
    <Screen edges={['top']}>
      <View style={{ gap: 20 }}>
        <DashboardHeader firstName={state.firstName} />
        {DASHBOARD_SECTIONS.filter((s) => s.isVisible(state)).map(({ id, Component }) => (
          <Component key={id} state={state} />
        ))}
      </View>
    </Screen>
  );
}