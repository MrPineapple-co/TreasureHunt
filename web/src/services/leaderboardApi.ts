import type { TeamState } from './teamApi';

/**
 * Repeatedly calls `fetchOnce` and reports results; returns an unsubscribe
 * function. SSE (the server's /stream routes) would be instant, but
 * Cloudflare Quick Tunnels don't reliably deliver long-lived streaming
 * responses — the connection opens fine but no bytes ever arrive. Polling
 * works over any proxy.
 */
function poll<T>(fetchOnce: () => Promise<T>, onUpdate: (value: T) => void, intervalMs = 3000): () => void {
  let cancelled = false;
  async function tick() {
    if (cancelled) return;
    try {
      const value = await fetchOnce();
      if (!cancelled) onUpdate(value);
    } catch {
      // Transient network hiccup — the next tick retries.
    }
  }
  void tick();
  const interval = setInterval(tick, intervalMs);
  return () => {
    cancelled = true;
    clearInterval(interval);
  };
}

export const leaderboardApi = {
  async getLeaderboard(): Promise<TeamState[]> {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) throw new Error('Could not load the leaderboard');
    return res.json();
  },

  subscribeLeaderboard(onUpdate: (teams: TeamState[]) => void): () => void {
    return poll(() => leaderboardApi.getLeaderboard(), onUpdate);
  },
};

export const monitorApi = {
  async getMonitor(adminKey: string): Promise<TeamState[]> {
    const res = await fetch('/api/monitor', { headers: { 'x-admin-key': adminKey } });
    if (!res.ok) throw new Error(res.status === 401 ? 'Invalid admin key' : 'Monitor is not available');
    return res.json();
  },

  subscribeMonitor(adminKey: string, onUpdate: (teams: TeamState[]) => void): () => void {
    return poll(() => monitorApi.getMonitor(adminKey), onUpdate);
  },

  async deleteTeam(adminKey: string, teamId: string): Promise<void> {
    const res = await fetch(`/api/monitor/teams/${encodeURIComponent(teamId)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey },
    });
    if (!res.ok) throw new Error(res.status === 401 ? 'Invalid admin key' : 'Could not delete team');
  },

  async deleteAllTeams(adminKey: string): Promise<void> {
    const res = await fetch('/api/monitor/teams', { method: 'DELETE', headers: { 'x-admin-key': adminKey } });
    if (!res.ok) throw new Error(res.status === 401 ? 'Invalid admin key' : 'Could not clear teams');
  },

  /** Idempotent — creates the hidden dev team if missing, or returns it. `passcode` is only non-null the first time (it can't be recovered once hashed). */
  async createDevTeam(adminKey: string): Promise<{ created: boolean; passcode: string | null; state: TeamState }> {
    const res = await fetch('/api/monitor/dev-team', { method: 'POST', headers: { 'x-admin-key': adminKey } });
    if (!res.ok) throw new Error(res.status === 401 ? 'Invalid admin key' : 'Could not create dev team');
    return res.json();
  },
};
