import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { Brand } from '@/constants/brand';
import { cancelMeetup } from '@/features/meetups/api';

/** "Cancel meetup" for anyone in the group, at any time. Asks once before cancelling for everyone. */
export function CancelMeetup({ meetupId, onDone }: { meetupId: string; onDone: () => void }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    const result = await cancelMeetup(meetupId);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onDone();
  };

  if (!asking) return <Button label="Cancel meetup" variant="secondary" onPress={() => setAsking(true)} />;

  return (
    <View style={styles.wrap}>
      <AppText variant="caption" color={Brand.textMuted}>
        This cancels the meetup for everyone in your group. You can pick a different idea afterwards.
      </AppText>
      <View style={styles.buttons}>
        <Button label="Yes, cancel it" loading={busy} disabled={busy} onPress={cancel} style={styles.flex} />
        <Button label="Keep it" variant="secondary" disabled={busy} onPress={() => setAsking(false)} style={styles.flex} />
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