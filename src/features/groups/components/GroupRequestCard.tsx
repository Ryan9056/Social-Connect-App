import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormMessage } from '@/components/ui/FormMessage';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { memberProfileHref } from '@/constants/routes';
import { respondToGroupRequest } from '@/features/groups/api';
import type { GroupRequest } from '@/features/groups/types';
import { SignalBars } from '@/features/matching/components/SignalBars';

const MEMBER_COLORS = ['#7A3FA0', '#1F6F6B', '#D98A1F', '#2F6FB5', '#B8456B'];

/** An invitation to join a group: who is in it, what they share, and Accept / Decline. */
export function GroupRequestCard({ request, onDone }: { request: GroupRequest; onDone: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const respond = async (accept: boolean) => {
    setBusy(accept ? 'accept' : 'decline');
    setError(null);
    const result = await respondToGroupRequest(request.groupId, accept);
    setBusy(null);
    if (!result.ok) {
      setError(result.message);
      // The request may have been cancelled meanwhile; refresh so the card goes away if so.
      onDone();
      return;
    }
    onDone();
  };

  const size = request.members.length;
  const score = request.score !== null ? request.score / 100 : null;

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <View style={styles.titleBlock}>
          <AppText variant="label" color={Brand.red} style={styles.eyebrow}>GROUP REQUEST</AppText>
          <AppText variant="heading">{request.name}</AppText>
          <AppText variant="caption" color={Brand.textMuted}>
            {size} people · you're invited
          </AppText>
        </View>
        {score !== null ? (
          <View style={styles.score}>
            <SignalBars score={score} height={24} />
            <AppText variant="label">{request.score}%</AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.members}>
        {request.members.map((m, i) => (
          <Pressable
            key={m.id}
            style={styles.member}
            accessibilityRole="button"
            accessibilityLabel={`View ${m.name}'s profile`}
            onPress={() => router.push(memberProfileHref(m.id))}>
            <Avatar name={m.name} size={36} color={MEMBER_COLORS[i % MEMBER_COLORS.length]} />
            <AppText variant="caption" color={Brand.textMuted} numberOfLines={1} style={styles.memberName}>
              {m.name}
            </AppText>
            {m.role === 'owner' ? (
              <AppText variant="caption" color={Brand.red} style={styles.creator}>Organizer</AppText>
            ) : null}
          </Pressable>
        ))}
      </View>
      <AppText variant="caption" color={Brand.textMuted}>Tap a person to view their profile.</AppText>

      {request.interests.length > 0 ? (
        <View style={styles.block}>
          <AppText variant="label">Shared interests</AppText>
          <View style={styles.tags}>
            {request.interests.map((t) => <Tag key={t} label={t} />)}
          </View>
        </View>
      ) : null}

      {error ? <FormMessage>{error}</FormMessage> : null}

      {confirmDecline ? (
        <View style={styles.block}>
          <AppText variant="caption" color={Brand.textMuted}>
            Declining disbands this group for everyone, and they'll need to find new matches.
          </AppText>
          <View style={styles.buttons}>
            <Button label="Yes, decline" loading={busy === 'decline'} disabled={busy !== null} onPress={() => respond(false)} style={styles.flex} />
            <Button label="Keep request" variant="secondary" disabled={busy !== null} onPress={() => setConfirmDecline(false)} style={styles.flex} />
          </View>
        </View>
      ) : (
        <View style={styles.buttons}>
          <Button label="Accept" loading={busy === 'accept'} disabled={busy !== null} onPress={() => respond(true)} style={styles.flex} />
          <Button label="Decline" variant="secondary" disabled={busy !== null} onPress={() => setConfirmDecline(true)} style={styles.flex} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  titleBlock: { flex: 1, gap: 2 },
  eyebrow: { letterSpacing: 1, fontWeight: '800' },
  score: { alignItems: 'flex-end', gap: 4 },
  members: { flexDirection: 'row', gap: 10 },
  member: { alignItems: 'center', gap: 2, width: 52 },
  memberName: { textAlign: 'center', width: 52 },
  creator: { fontSize: 10, lineHeight: 12, fontWeight: '700' },
  block: { gap: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  buttons: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
});