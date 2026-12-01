import type { SectionProps } from '@/features/dashboard/sections/types';
import { MeetupRequestCard } from '@/features/meetups/components/MeetupRequestCard';

/** A suggested meetup this person hasn't answered yet. */
export function MeetupRequestSection({ state }: SectionProps) {
  if (!state.meetup) return null;
  return <MeetupRequestCard meetup={state.meetup} onDone={state.refresh} />;
}