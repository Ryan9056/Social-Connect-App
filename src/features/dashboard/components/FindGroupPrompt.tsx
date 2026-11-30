import { useRouter } from 'expo-router';

import { EmptyState } from '@/components/ui/EmptyState';
import { FINDING_GROUP_HREF } from '@/constants/routes';

/** Reusable "find a group first" prompt for tabs that need a group (Schedule, Meetup). */
export function FindGroupPrompt({ glyph, title, message }: { glyph: string; title: string; message: string }) {
  const router = useRouter();
  return (
    <EmptyState
      glyph={glyph}
      title={title}
      message={message}
      actionLabel="Find my group"
      onActionPress={() => router.push(FINDING_GROUP_HREF)}
    />
  );
}