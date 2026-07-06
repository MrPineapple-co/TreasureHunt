import { useState } from 'react';
import { monitorApi } from '@/services/leaderboardApi';

const ADMIN_KEY_STORAGE = 'burning-truth/admin-key';

/** Shared admin-key gate for organizer-only screens (/monitor, /dev) — validates against the same /api/monitor endpoint and remembers the key for the tab session. */
export function useAdminKey() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? '');
  const [authedKey, setAuthedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  async function unlock() {
    setChecking(true);
    setError(null);
    try {
      await monitorApi.getMonitor(adminKey);
      sessionStorage.setItem(ADMIN_KEY_STORAGE, adminKey);
      setAuthedKey(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify the admin key');
    } finally {
      setChecking(false);
    }
  }

  return { adminKey, setAdminKey, authedKey, unlock, error, checking };
}
