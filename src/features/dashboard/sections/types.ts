import type { ComponentType } from 'react';

import type { DashboardState } from '@/features/dashboard/types';

export type SectionProps = { state: DashboardState };

export type DashboardSection = {
  id: string;
  /** Return false to hide the section for the current state. */
  isVisible: (state: DashboardState) => boolean;
  Component: ComponentType<SectionProps>;
};