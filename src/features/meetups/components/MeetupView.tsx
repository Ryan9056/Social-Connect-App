import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import { Brand } from '@/constants/brand';
import { chatRoomHref } from '@/constants/routes';
import { CancelMeetup } from '@/features/meetups/components/CancelMeetup';
import { MeetupResponse } from '@/features/meetups/components/MeetupResponse';
import { MemberResponses } from '@/features/meetups/components/MemberResponses';
import { StatusPill } from '@/features/meetups/components/StatusPill';
import { addressLine, costLabel, durationLabel, formatTimeRange, FULL_DAY_NAMES, meetupEmoji, meetupWhen, toMinutes } from '@/features/meetups/format';
import type { Meetup } from '@/features/meetups/types';

/**
 * The meetup tab for a group that has one. While waiting it shows who has said yes and who hasn't;
 * once everyone has accepted it shows the full details. Anyone can cancel at any time.
 */
export function MeetupView({ meetup, onChanged }: { meetup: Meetup; onChanged: () => void }) {
  const router = useRouter();
  const confirmed = meetup.status === 'confirmed';
  const going = meetup.members.filter((m) => m.rsvp === 'going').length;
  const me = meetup.members.find((m) => m.isMe);
  const needsMyAnswer = !confirmed && me?.rsvp === 'pending';
  const start = toMinutes(meetup.startTime);
  const end = toMinutes(meetup.endTime);
  const address = addressLine(meetup.place);

  return (
    <View style={styles.wrap}>
      <Card style={styles.card}>
        <StatusPill label={confirmed ? 'Confirmed' : 'Waiting for everyone'} tone={confirmed ? 'green' : 'amber'} />
        <View style={styles.row}>
          <View style={styles.tile}><AppText style={styles.emoji}>{meetupEmoji(meetup)}</AppText></View>
          <View style={styles.flex}>
            <AppText variant="heading">{meetup.name}</AppText>
            <AppText variant="caption" color={Brand.textMuted}>{meetupWhen(meetup)}</AppText>
            {meetup.place ? <AppText variant="caption" color={Brand.textMuted}>{meetup.place.name}</AppText> : null}
          </View>
        </View>
        {!confirmed ? (
          <View style={styles.progress}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(going / Math.max(meetup.members.length, 1)) * 100}%` }]} />
            </View>
            <AppText variant="caption" color={Brand.textMuted}>
              {going} of {meetup.members.length} accepted. It becomes official when everyone says yes.
            </AppText>
          </View>
        ) : null}
      </Card>

      {confirmed ? (
        <>
          <View style={styles.block}>
            <SectionLabel title="When" />
            <Card style={styles.info}>
              <AppText variant="heading">{FULL_DAY_NAMES[meetup.day]}</AppText>
              <AppText>{formatTimeRange(start, end)} · {durationLabel(end - start)}</AppText>
              <AppText variant="caption" color={Brand.textMuted}>Days of the week only for now. Exact dates come later.</AppText>
            </Card>
          </View>

          <View style={styles.block}>
            <SectionLabel title="Where" />
            <Card style={styles.info}>
              <AppText variant="heading">{meetup.place?.name ?? 'To be decided'}</AppText>
              {address ? <AppText color={Brand.textMuted}>{address}{meetup.place?.zip ? ` ${meetup.place.zip}` : ''}</AppText> : null}
              {meetup.place && !meetup.place.street ? (
                <AppText variant="caption" color={Brand.textMuted}>On the UC campus. No street address.</AppText>
              ) : null}
            </Card>
          </View>

          <View style={styles.block}>
            <SectionLabel title="About" />
            <Card style={styles.info}>
              {meetup.description ? <AppText>{meetup.description}</AppText> : null}
              <AppText variant="caption" color={Brand.textMuted}>Cost: {costLabel(meetup.cost)} per person</AppText>
              {meetup.interests.length > 0 ? (
                <View style={styles.tags}>{meetup.interests.map((t) => <Tag key={t} label={t} />)}</View>
              ) : null}
            </Card>
          </View>
        </>
      ) : null}

      <View style={styles.block}>
        <SectionLabel title={confirmed ? "Who's coming" : 'Responses'} />
        <Card style={styles.list}>
          <MemberResponses members={meetup.members} />
        </Card>
      </View>

      <View style={styles.actions}>
        {needsMyAnswer ? <MeetupResponse meetup={meetup} onDone={onChanged} /> : null}
        {confirmed ? <Button label="Open group chat" onPress={() => router.push(chatRoomHref(meetup.groupId))} /> : null}
        <CancelMeetup meetupId={meetup.id} onDone={onChanged} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  card: { gap: 12 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  flex: { flex: 1, gap: 1 },
  tile: { width: 52, height: 52, borderRadius: 14, backgroundColor: Brand.redSoft, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 26, lineHeight: 32 },
  progress: { gap: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: Brand.track, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: Brand.success },
  block: { gap: 10 },
  info: { gap: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  list: { paddingVertical: 4 },
  actions: { gap: 10 },
});