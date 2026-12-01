import type { Href } from 'expo-router';

/** Central route constants (cast once here so screens stay free of `as Href`). */
export const HOME_HREF = '/home' as Href;
export const SCHEDULE_HREF = '/schedule' as Href;
export const MEETUP_HREF = '/meetup' as Href;
export const CHAT_HREF = '/chat' as Href;
export const ME_HREF = '/me' as Href;
export const FINDING_GROUP_HREF = '/finding-group' as Href;
export const EDIT_INTERESTS_HREF = '/edit-interests' as Href;
export const EDIT_PROFILE_HREF = '/edit-profile' as Href;
/** Another member's profile (opened from group cards, requests and the dashboard member list). */
export const memberProfileHref = (profileId: string) =>
  ({ pathname: '/member-profile', params: { id: profileId } }) as unknown as Href;
/** One group's conversation. */
export const chatRoomHref = (groupId: string) =>
  ({ pathname: '/chat-room', params: { id: groupId } }) as unknown as Href;
export const ACTIVITY_IDEAS_HREF = '/activity-ideas' as Href;