import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { Brand } from '@/constants/brand';
import { respondToMeetup } from '@/features/meetups/api';
import type { Meetup } from '@/features/meetups/types';

/** Accept / Decline for a suggested meetup. Declining cancels it for everyone, so it asks twice. */
export function MeetupResponse({ meetup, onDone }: { meetup: Meetup; onDone: () => void }) {
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const respond = async (accept: boolean) => {
    setBusy(accept ? 'accept' : 'decline');
    setError(null);
    const result = await respondToMeetup(meetup.id, accept);
    setBusy(null);
    if (!result.ok) setError(result.message); // it may have been cancelled meanwhile; the refresh below clears the card
    onDone();
  };

  if (confirmDecline) {
    return (
      <View style={styles.wrap}>
        <AppText variant="caption" color={Brand.textMuted}>
          Declining cancels this meetup for everyone. Your group can pick another idea.
        </AppText>
        <View style={styles.buttons}>
          <Button label="Yes, decline" loading={busy === 'decline'} disabled={busy !== null} onPress={() => respond(false)} style={styles.flex} />
          <Button label="Keep it" variant="secondary" disabled={busy !== null} onPress={() => setConfirmDecline(false)} style={styles.flex} />
        </View>
        {error ? <FormMessage>{error}</FormMessage> : null}
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.buttons}>
        <Button label="Accept" loading={busy === 'accept'} disabled={busy !== null} onPress={() => respond(true)} style={styles.flex} />
        <Button label="Decline" variant="secondary" disabled={busy !== null} onPress={() => setConfirmDecline(true)} style={styles.flex} />
      </View>
      {error ? <FormMessage>{error}</FormMessage> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  buttons: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
});