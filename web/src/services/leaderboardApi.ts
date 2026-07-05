import type { TeamState } from './teamApi';

export const leaderboardApi = {
  async getLeaderboard(): Promise<TeamState[]> {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) throw new Error('Could not load the leaderboard');
    return res.json();
  },

  /** Opens an SSE connection; returns an unsubscribe function. */
  subscribeLeaderboard(onUpdate: (teams: TeamState[]) => void): () => void {
    const source = new EventSource('/api/leaderboard/stream');
    source.onmessage = (event) => onUpdate(JSON.parse(event.data) as TeamState[]);
    return () => source.close();
  },
};

export const monitorApi = {
  async getMonitor(adminKey: string): Promise<TeamState[]> {
    const res = await fetch('/api/monitor', { headers: { 'x-admin-key': adminKey } });
    if (!res.ok) throw new Error(res.status === 401 ? 'Invalid admin key' : 'Monitor is not available');
    return res.json();
  },

  /** Opens an SSE connection (admin key passed as a query param — EventSource can't set headers); returns an unsubscribe function. */
  subscribeMonitor(adminKey: string, onUpdate: (teams: TeamState[]) => void): () => void {
    const source = new EventSource(`/api/monitor/stream?key=${encodeURIComponent(adminKey)}`);
    source.onmessage = (event) => onUpdate(JSON.parse(event.data) as TeamState[]);
    return () => source.close();
  },
};
