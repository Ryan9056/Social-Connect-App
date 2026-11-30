import { useRouter } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { SCHEDULE_HREF } from '@/constants/routes';
import type { SectionProps } from '@/features/dashboard/sections/types';

export function AvailabilityCta(_: SectionProps) {
  const router = useRouter();
  return <Button label="Add your availability" onPress={() => router.push(SCHEDULE_HREF)} />;
}