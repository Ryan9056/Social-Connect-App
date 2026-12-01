import { getCatalog } from '@/features/interests/api';
import type { ActivityIdea, Meetup, MeetupMember, Place, Rsvp } from '@/features/meetups/types';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

const fail = (e: unknown): { ok: false; message: string } => ({
  ok: false,
  message: e instanceof Error ? e.message : 'Could not reach the server.',
});

type PlaceRow = { name: string; street: string | null; zip: string | null; city: string | null; state: string | null };
const toPlace = (p: PlaceRow): Place => ({ name: p.name, street: p.street, zip: p.zip, city: p.city, state: p.state });

type IdeaRow = {
  activity_id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  cost: number;
  indoor: boolean;
  earliest_hour: number;
  latest_hour: number;
  interests: string[] | null;
  location: PlaceRow;
};

/** All activity ideas, with their UC location (`get_activity_ideas`). */
export async function fetchActivityIdeas(): Promise<ApiResult<ActivityIdea[]>> {
  try {
    const { data, error } = await supabase.rpc('get_activity_ideas');
    if (error) return { ok: false, message: error.message };
    return {
      ok: true,
      data: ((data ?? []) as IdeaRow[]).map((r) => ({
        id: r.activity_id,
        name: r.name,
        description: r.description,
        durationMinutes: r.duration_minutes,
        cost: Number(r.cost),
        indoor: r.indoor,
        earliestHour: r.earliest_hour,
        latestHour: r.latest_hour,
        interests: r.interests ?? [],
        place: toPlace(r.location),
      })),
    };
  } catch (e) {
    return fail(e);
  }
}

/** Interest names for each of the given people (members of the same group are visible to each other). */
export async function fetchMemberInterests(profileIds: string[]): Promise<ApiResult<string[][]>> {
  try {
    if (profileIds.length === 0) return { ok: true, data: [] };
    const [links, catalog] = await Promise.all([
      supabase.from('user_interest').select('profile_id, interest_id').in('profile_id', profileIds),
      getCatalog(),
    ]);
    if (links.error) return { ok: false, message: links.error.message };
    if (!catalog.ok) return catalog;
    const nameById = new Map(catalog.data.map((c) => [c.id, c.name]));
    const byPerson = new Map<string, string[]>(profileIds.map((id) => [id, []]));
    for (const l of links.data ?? []) {
      const name = nameById.get(l.interest_id as string);
      if (name) byPerson.get(l.profile_id as string)?.push(name);
    }
    return { ok: true, data: profileIds.map((id) => byPerson.get(id) ?? []) };
  } catch (e) {
    return fail(e);
  }
}

type MeetupRow = {
  event_id: string;
  group_id: string;
  group_name: string;
  name: string;
  description: string | null;
  status: 'pending' | 'confirmed';
  day: number;
  start_time: string;
  end_time: string;
  cost: number;
  suggested_by: string;
  location: PlaceRow | null;
  interests: string[] | null;
  members: { profile_id: string; username: string | null; rsvp: Rsvp; is_me: boolean; suggested: boolean }[] | null;
};

/** My group's current meetup, waiting or confirmed, or null (`get_current_meetup`). */
export async function fetchCurrentMeetup(): Promise<ApiResult<Meetup | null>> {
  try {
    const { data, error } = await supabase.rpc('get_current_meetup');
    if (error) return { ok: false, message: error.message };
    const r = data as MeetupRow | null;
    if (!r) return { ok: true, data: null };
    const members: MeetupMember[] = (r.members ?? []).map((m) => ({
      id: m.profile_id,
      name: m.username ?? 'Member',
      rsvp: m.rsvp,
      isMe: m.is_me,
      suggested: m.suggested,
    }));
    return {
      ok: true,
      data: {
        id: r.event_id,
        groupId: r.group_id,
        groupName: r.group_name,
        name: r.name,
        description: r.description,
        status: r.status,
        day: r.day,
        startTime: r.start_time,
        endTime: r.end_time,
        cost: Number(r.cost),
        suggestedBy: r.suggested_by,
        place: r.location ? toPlace(r.location) : null,
        interests: r.interests ?? [],
        members,
      },
    };
  } catch (e) {
    return fail(e);
  }
}

/** Suggest a meetup to my group (`suggest_meetup`). Returns the new meetup's id. */
export async function suggestMeetup(args: {
  activityId: string;
  day: number;
  startHHMM: string;
  endHHMM: string;
}): Promise<ApiResult<string>> {
  try {
    const { data, error } = await supabase.rpc('suggest_meetup', {
      p_activity_id: args.activityId,
      p_day: args.day,
      p_start: args.startHHMM,
      p_end: args.endHHMM,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: data as string };
  } catch (e) {
    return fail(e);
  }
}

/** Accept or decline. 'cancelled' means a decline ended the meetup; 'confirmed' means that was the last yes. */
export async function respondToMeetup(eventId: string, accept: boolean): Promise<ApiResult<'accepted' | 'confirmed' | 'cancelled'>> {
  try {
    const { data, error } = await supabase.rpc('respond_to_meetup', { p_event_id: eventId, p_accept: accept });
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: data as 'accepted' | 'confirmed' | 'cancelled' };
  } catch (e) {
    return fail(e);
  }
}

/** Cancel the meetup for everyone (`cancel_meetup`). */
export async function cancelMeetup(eventId: string): Promise<ApiResult<null>> {
  try {
    const { error } = await supabase.rpc('cancel_meetup', { p_event_id: eventId });
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: null };
  } catch (e) {
    return fail(e);
  }
}