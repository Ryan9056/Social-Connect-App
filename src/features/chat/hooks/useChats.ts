import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchChats } from '@/features/chat/api';
import { useMyProfileId } from '@/features/chat/hooks/useMyProfileId';
import { loadLastRead } from '@/features/chat/readState';
import type { ChatSummary } from '@/features/chat/types';
import { supabase } from '@/lib/supabase';

const POLL_MS = 10000;

/**
 * The chat list. Re-read when the tab is shown, when a new message arrives (live), and every
 * few seconds as a fallback if live updates aren't switched on in the database.
 */
export function useChats() {
  const meId = useMyProfileId();
  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [lastRead, setLastRead] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);

  const load = useCallback(async () => {
    const result = await fetchChats();
    if (!alive.current) return;
    if (result.ok) {
      setChats(result.data);
      setError(null);
    } else {
      setError(result.message);
    }
    if (meId) {
      const read = await loadLastRead(meId);
      if (alive.current) setLastRead(read);
    }
  }, [meId]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      const timer = setInterval(load, POLL_MS);
      const channel = supabase
        .channel('chat-list')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'group_message' }, () => load())
        .subscribe();
      return () => {
        clearInterval(timer);
        supabase.removeChannel(channel);
      };
    }, [load]),
  );

  const isUnread = (c: ChatSummary) =>
    !!c.lastAt && c.lastSenderId !== meId && (!lastRead[c.id] || lastRead[c.id] < c.lastAt);

  return { chats, meId, error, refresh: load, isUnread };
}