import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Brand } from '@/constants/brand';
import { avatarColor } from '@/features/chat/avatarColor';
import { MeetupResponse } from '@/features/meetups/components/MeetupResponse';
import { addressLine, meetupEmoji, meetupWhen } from '@/features/meetups/format';
import type { Meetup } from '@/features/meetups/types';

/** Shown on the home screen to members who haven't answered a suggested meetup yet. */
export function MeetupRequestCard({ meetup, onDone }: { meetup: Meetup; onDone: () => void }) {
  const suggester = meetup.members.find((m) => m.suggested);
  const who = suggester ? (suggester.isMe ? 'You' : suggester.name) : 'Someone';
  const address = addressLine(meetup.place);

  return (
    <Card style={styles.card}>
      <View style={styles.titleBlock}>
        <AppText variant="label" color={Brand.red} style={styles.eyebrow}>MEETUP REQUEST</AppText>
        <AppText variant="caption" color={Brand.textMuted}>
          {who} suggested a meetup for {meetup.groupName}
        </AppText>
      </View>

      <View style={styles.row}>
        <View style={styles.tile}><AppText style={styles.emoji}>{meetupEmoji(meetup)}</AppText></View>
        <View style={styles.flex}>
          <AppText variant="heading">{meetup.name}</AppText>
          <AppText variant="caption" color={Brand.textMuted}>{meetupWhen(meetup)}</AppText>
          {meetup.place ? (
            <AppText variant="caption" color={Brand.textMuted}>
              {meetup.place.name}{address ? ` · ${address}` : ''}
            </AppText>
          ) : null}
        </View>
      </View>

      {meetup.description ? <AppText color={Brand.textMuted}>{meetup.description}</AppText> : null}

      <View style={styles.avatars}>
        {meetup.members.map((m) => (
          <View key={m.id} style={[styles.avatar, m.rsvp !== 'going' && styles.dim]}>
            <Avatar name={m.name} size={32} color={avatarColor(m.name)} />
          </View>
        ))}
        <AppText variant="caption" color={Brand.textMuted} style={styles.going}>
          {meetup.members.filter((m) => m.rsvp === 'going').length} of {meetup.members.length} going
        </AppText>
      </View>

      <MeetupResponse meetup={meetup} onDone={onDone} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, borderWidth: 2, borderColor: Brand.red },
  titleBlock: { gap: 2 },
  eyebrow: { letterSpacing: 1, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  flex: { flex: 1, gap: 1 },
  tile: { width: 48, height: 48, borderRadius: 14, backgroundColor: Brand.redSoft, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 24, lineHeight: 30 },
  avatars: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  avatar: {},
  dim: { opacity: 0.35 },
  going: { marginLeft: 6 },
});