import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchMessages, PAGE_SIZE, sendMessage } from '@/features/chat/api';
import { markRead } from '@/features/chat/readState';
import type { ChatMessage } from '@/features/chat/types';
import { supabase } from '@/lib/supabase';

const POLL_MS = 5000;

const byTime = (a: ChatMessage, b: ChatMessage) =>
  a.sentAt < b.sentAt ? -1 : a.sentAt > b.sentAt ? 1 : a.id < b.id ? -1 : 1;

/** Adds/updates messages by id and keeps them oldest -> newest. Unsent local messages are kept. */
function merge(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const map = new Map(current.map((m) => [m.id, m]));
  for (const m of incoming) map.set(m.id, m);
  return [...map.values()].sort(byTime);
}

/**
 * One group's messages. Loads the latest page, pages back on demand, adds new messages the moment
 * they arrive (live), polls every few seconds as a fallback, and sends with an optimistic bubble.
 */
export function useConversation(groupId: string | undefined, meId: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  const counter = useRef(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const loadLatest = useCallback(
    async (initial: boolean) => {
      if (!groupId) return;
      const result = await fetchMessages(groupId);
      if (!alive.current) return;
      if (!result.ok) {
        if (initial) setError(result.message);
        setLoading(false);
        return;
      }
      setError(null);
      setMessages((cur) => merge(cur, result.data));
      if (initial) setHasMore(result.data.length === PAGE_SIZE);
      setLoading(false);
    },
    [groupId],
  );

  useEffect(() => {
    if (!groupId) return;
    loadLatest(true);
    const timer = setInterval(() => loadLatest(false), POLL_MS);
    const channel = supabase
      .channel(`chat-${groupId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'group_message', filter: `group_id=eq.${groupId}` },
        (payload) => {
          const r = payload.new as { message_id: string; sender_profile_id: string; message: string; sent_at: string };
          const incoming: ChatMessage = { id: r.message_id, senderId: r.sender_profile_id, text: r.message, sentAt: r.sent_at };
          setMessages((cur) => {
            // My own message arriving live replaces the bubble still marked "sending".
            const withoutTwin =
              incoming.senderId === meId
                ? cur.filter((m) => !(m.state === 'sending' && m.text === incoming.text))
                : cur;
            return merge(withoutTwin, [incoming]);
          });
        },
      )
      .subscribe();
    return () => {
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [groupId, loadLatest, meId]);

  // Remember how far this device has read.
  useEffect(() => {
    const newest = [...messages].reverse().find((m) => !m.state);
    if (meId && groupId && newest) markRead(meId, groupId, newest.sentAt);
  }, [messages, meId, groupId]);

  const loadOlder = useCallback(async () => {
    if (!groupId || loadingOlder || !hasMore) return;
    const oldest = messages.find((m) => !m.state);
    if (!oldest) return;
    setLoadingOlder(true);
    const result = await fetchMessages(groupId, oldest.sentAt);
    if (!alive.current) return;
    setLoadingOlder(false);
    if (!result.ok) return;
    setHasMore(result.data.length === PAGE_SIZE);
    setMessages((cur) => merge(cur, result.data));
  }, [groupId, hasMore, loadingOlder, messages]);

  const deliver = useCallback(
    async (tempId: string, text: string) => {
      if (!groupId) return;
      const result = await sendMessage(groupId, text);
      if (!alive.current) return;
      setMessages((cur) => {
        const rest = cur.filter((m) => m.id !== tempId);
        if (!result.ok) {
          const failed = cur.find((m) => m.id === tempId);
          return failed ? merge(rest, [{ ...failed, state: 'failed' }]) : cur;
        }
        return merge(rest, [result.data]);
      });
    },
    [groupId],
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || !meId) return;
      const tempId = `local-${Date.now()}-${counter.current++}`;
      const temp: ChatMessage = { id: tempId, senderId: meId, text, sentAt: new Date().toISOString(), state: 'sending' };
      setMessages((cur) => merge(cur, [temp]));
      deliver(tempId, text);
    },
    [deliver, meId],
  );

  const retry = useCallback(
    (tempId: string) => {
      const failed = messages.find((m) => m.id === tempId);
      if (!failed) return;
      setMessages((cur) => cur.map((m) => (m.id === tempId ? { ...m, state: 'sending' } : m)));
      deliver(tempId, failed.text);
    },
    [deliver, messages],
  );

  return { messages, loading, error, hasMore, loadingOlder, loadOlder, send, retry };
}