import { useEffect, useState } from 'react';

import { getProfileId } from '@/features/interests/api';
import { useAuth } from '@/providers/AuthProvider';

/** The signed-in person's profile id (what messages are tagged with). */
export function useMyProfileId(): string | null {
  const { user } = useAuth();
  const [id, setId] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    getProfileId(userId).then((r) => {
      if (!cancelled && r.ok) setId(r.data);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return id;
}