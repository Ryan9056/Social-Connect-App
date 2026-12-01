import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchGroupAvailability, fetchMyAvailability, saveMyAvailability, type MemberAvailability } from '@/features/availability/api';
import { emptySlots, type Slots } from '@/features/availability/slots';

const SAVE_DELAY_MS = 700;
const SAVED_SHOWN_MS = 2200;
const POLL_MS = 10000;

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/**
 * My availability (edited locally, saved automatically a moment after the last change) plus everyone
 * in the group (re-read every few seconds so new times show up).
 */
export function useAvailability(groupId: string) {
  const [mine, setMine] = useState<Slots>(emptySlots);
  const [loaded, setLoaded] = useState(false);
  const [members, setMembers] = useState<MemberAvailability[]>([]);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [error, setError] = useState<string | null>(null);

  const mineRef = useRef<Slots>(mine);
  const dirty = useRef(false);
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
  }, []);

  const flush = useCallback(async () => {
    if (saving.current || !dirty.current) return;
    saving.current = true;
    dirty.current = false;
    setSaveState('saving');
    const result = await saveMyAvailability(mineRef.current);
    saving.current = false;
    if (!alive.current) return;
    if (!result.ok) {
      dirty.current = true; // keep the change so a retry sends it
      setError(result.message);
      setSaveState('error');
      return;
    }
    setError(null);
    if (dirty.current) {
      flush(); // more changes arrived while saving
      return;
    }
    setSaveState('saved');
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => alive.current && setSaveState('idle'), SAVED_SHOWN_MS);
  }, []);

  // Save immediately if the screen closes with an unsaved change.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (dirty.current && !saving.current) saveMyAvailability(mineRef.current);
    },
    [],
  );

  const change = useCallback(
    (next: Slots) => {
      mineRef.current = next;
      dirty.current = true;
      setMine(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_DELAY_MS);
    },
    [flush],
  );

  const retry = useCallback(() => {
    dirty.current = true;
    flush();
  }, [flush]);

  const load = useCallback(async () => {
    const [m, g] = await Promise.all([
      loaded || dirty.current ? Promise.resolve(null) : fetchMyAvailability(),
      fetchGroupAvailability(groupId),
    ]);
    if (!alive.current) return;
    if (m) {
      if (m.ok && !dirty.current) {
        mineRef.current = m.data;
        setMine(m.data);
        setLoaded(true);
      } else if (!m.ok) {
        setError(m.message);
        setLoaded(true);
      }
    }
    if (g.ok) setMembers(g.data);
  }, [groupId, loaded]);

  useFocusEffect(
    useCallback(() => {
      load();
      const t = setInterval(load, POLL_MS);
      return () => clearInterval(t);
    }, [load]),
  );

  return { mine, change, loaded, members, saveState, error, retry };
}