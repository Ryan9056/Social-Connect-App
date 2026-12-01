import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormMessage } from '@/components/ui/FormMessage';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Brand } from '@/constants/brand';
import { HOME_HREF, MEETUP_HREF, SCHEDULE_HREF } from '@/constants/routes';
import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';
import { suggestMeetup } from '@/features/meetups/api';
import { IdeaCard } from '@/features/meetups/components/IdeaCard';
import { IdeaRow } from '@/features/meetups/components/IdeaRow';
import { toHHMM } from '@/features/meetups/format';
import { useActivityIdeas } from '@/features/meetups/hooks/useActivityIdeas';

const FIRST_BATCH = 3;
const MORE_BATCH = 3;

/** Activity ideas for the group: a top pick, a few other options, and a button that sends one to everyone. */
export function ActivityIdeasScreen() {
  const router = useRouter();
  const { group, meetup } = useDashboardState();
  const { loading, error, suggestions } = useActivityIdeas(group?.status === 'active' ? group : null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [shown, setShown] = useState(FIRST_BATCH);
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace(HOME_HREF));

  const picked = suggestions.find((s) => s.idea.id === pickedId) ?? suggestions[0];
  const others = suggestions.filter((s) => s !== picked);
  const visible = others.slice(0, shown);

  const send = async () => {
    if (!picked) return;
    setBusy(true);
    setSendError(null);
    const result = await suggestMeetup({
      activityId: picked.idea.id,
      day: picked.day,
      startHHMM: toHHMM(picked.startMin),
      endHHMM: toHHMM(picked.endMin),
    });
    setBusy(false);
    if (!result.ok) return setSendError(result.message);
    router.replace(MEETUP_HREF);
  };

  let body;
  if (!group || group.status !== 'active') {
    body = (
      <EmptyState glyph="🗓️" title="Your group isn't ready yet" message="Activity ideas open up once everyone in your group has accepted." />
    );
  } else if (meetup) {
    body = (
      <EmptyState
        glyph="📍"
        title="Your group already has a meetup"
        message="Cancel it on the Meetup tab if you want to pick a different idea."
        actionLabel="Go to Meetup"
        onActionPress={() => router.replace(MEETUP_HREF)}
      />
    );
  } else if (error) {
    body = <FormMessage>{error}</FormMessage>;
  } else if (loading) {
    body = <ActivityIndicator color={Brand.red} style={styles.loading} />;
  } else if (!picked) {
    body = <EmptyState glyph="💡" title="No ideas yet" message="There aren't any activity ideas to show right now." />;
  } else {
    body = (
      <>
        <IdeaCard
          suggestion={picked}
          eyebrow={picked === suggestions[0] ? 'TOP PICK' : 'YOUR PICK'}
          busy={busy}
          error={sendError}
          onSuggest={send}
        />

        {others.length > 0 ? (
          <View style={styles.block}>
            <SectionLabel title="Other ideas" />
            <Card style={styles.list}>
              {visible.map((s, i) => (
                <IdeaRow
                  key={s.idea.id}
                  suggestion={s}
                  last={i === visible.length - 1}
                  onPress={() => {
                    setPickedId(s.idea.id);
                    setSendError(null);
                  }}
                />
              ))}
            </Card>
            {shown < others.length ? (
              <Button label="Show more ideas" variant="secondary" onPress={() => setShown((n) => n + MORE_BATCH)} />
            ) : null}
            <AppText variant="caption" color={Brand.textMuted} align="center">
              Tap an idea to look at it, then suggest it to your group.
            </AppText>
          </View>
        ) : null}
      </>
    );
  }

  return (
    <Screen edges={['top']}>
      <View style={styles.page}>
        <View style={styles.header}>
          <BackButton onPress={goBack} />
        </View>
        <View style={styles.titleBlock}>
          <AppText variant="display" style={styles.title}>Activity ideas</AppText>
          <AppText color={Brand.textMuted}>Picked for your group's interests and best free time.</AppText>
        </View>
        {body}
        {group?.status === 'active' && !meetup && !loading ? (
          <Button label="Back to availability" variant="secondary" onPress={() => router.replace(SCHEDULE_HREF)} />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { gap: 16 },
  header: { flexDirection: 'row' },
  titleBlock: { gap: 4 },
  title: { fontSize: 28 },
  loading: { marginTop: 40 },
  block: { gap: 10 },
  list: { paddingHorizontal: 0, paddingVertical: 0, overflow: 'hidden' },
});