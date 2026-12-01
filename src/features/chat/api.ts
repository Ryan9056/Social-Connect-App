import type { ChatMessage, ChatSummary } from '@/features/chat/types';
import type { ApiResult } from '@/features/profile/api';
import { supabase } from '@/lib/supabase';

/** Messages per page when opening a chat / scrolling back. */
export const PAGE_SIZE = 40;

const fail = (e: unknown): { ok: false; message: string } => ({
  ok: false,
  message: e instanceof Error ? e.message : 'Could not reach the server.',
});

type ChatRow = {
  group_id: string;
  name: string;
  status: 'active' | 'archived';
  last_message: string | null;
  last_sender_id: string | null;
  last_at: string | null;
  sort_at: string;
  members: { profile_id: string; username: string | null }[] | null;
};

/** My chats, active group first. Comes from the `get_my_chats` database function. */
export async function fetchChats(): Promise<ApiResult<ChatSummary[]>> {
  try {
    const { data, error } = await supabase.rpc('get_my_chats');
    if (error) return { ok: false, message: error.message };
    return {
      ok: true,
      data: ((data ?? []) as ChatRow[]).map((r) => ({
        id: r.group_id,
        name: r.name,
        status: r.status,
        lastMessage: r.last_message,
        lastSenderId: r.last_sender_id,
        lastAt: r.last_at,
        sortAt: r.sort_at,
        members: (r.members ?? []).map((m) => ({ id: m.profile_id, name: m.username ?? 'Member' })),
      })),
    };
  } catch (e) {
    return fail(e);
  }
}

type MessageRow = { message_id: string; sender_profile_id: string; message: string; sent_at: string };

export const toMessage = (r: MessageRow): ChatMessage => ({
  id: r.message_id,
  senderId: r.sender_profile_id,
  text: r.message,
  sentAt: r.sent_at,
});

/** Newest-first page of messages, optionally only those older than `before`. Uses the `get_group_messages` database function. */
export async function fetchMessages(groupId: string, before?: string): Promise<ApiResult<ChatMessage[]>> {
  try {
    const { data, error } = await supabase.rpc('get_group_messages', {
      p_group_id: groupId,
      p_before: before ?? null,
      p_limit: PAGE_SIZE,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: ((data ?? []) as MessageRow[]).map(toMessage) };
  } catch (e) {
    return fail(e);
  }
}

/** Sends through the `send_group_message` database function (it checks you may write to the group). */
export async function sendMessage(groupId: string, text: string): Promise<ApiResult<ChatMessage>> {
  try {
    const { data, error } = await supabase.rpc('send_group_message', { p_group_id: groupId, p_message: text });
    if (error) return { ok: false, message: error.message };
    return { ok: true, data: toMessage(data as MessageRow) };
  } catch (e) {
    return fail(e);
  }
}