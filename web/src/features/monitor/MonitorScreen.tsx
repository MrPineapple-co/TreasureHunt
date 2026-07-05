import { useEffect, useState } from 'react';
import { monitorApi } from '@/services/leaderboardApi';
import type { TeamState } from '@/services/teamApi';
import { Button } from '@/components/Button';

const ADMIN_KEY_STORAGE = 'burning-truth/admin-key';

/**
 * Read-only view of every team for whoever is running the event on-site.
 * Not linked from anywhere in the player-facing UI — reach it by typing
 * /monitor and the ADMIN_KEY configured on the server.
 */
export function MonitorScreen() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? '');
  const [authedKey, setAuthedKey] = useState<string | null>(null);
  const [teams, setTeams] = useState<TeamState[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  async function handleUnlock() {
    setChecking(true);
    setError(null);
    try {
      const list = await monitorApi.getMonitor(adminKey);
      sessionStorage.setItem(ADMIN_KEY_STORAGE, adminKey);
      setTeams(list);
      setAuthedKey(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the monitor');
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    if (!authedKey) return;
    return monitorApi.subscribeMonitor(authedKey, setTeams);
  }, [authedKey]);

  if (!authedKey) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-ink-900 px-8 text-center">
        <h1 className="font-display text-2xl text-parchment-50">Organizer Monitor</h1>
        <input
          type="password"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          placeholder="Admin key"
          autoComplete="off"
          className="w-full max-w-xs rounded-md border border-parchment-100/30 bg-transparent px-4 py-3 text-center text-parchment-50 placeholder:text-parchment-100/40 focus:border-gold-400 focus:outline-none"
        />
        {error && <p className="text-sm text-oxblood-400">{error}</p>}
        <Button variant="secondary" onClick={handleUnlock} disabled={checking || !adminKey}>
          {checking ? 'Checking…' : 'Unlock'}
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-ink-900 p-4 text-parchment-50">
      <h1 className="mb-4 font-display text-2xl">Organizer Monitor</h1>
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-parchment-100/20 text-xs uppercase tracking-widest text-parchment-100/50">
            <th className="py-2 pr-4">Team</th>
            <th className="pr-4">Current stop</th>
            <th className="pr-4">Tiles</th>
            <th className="pr-4">Letters</th>
            <th className="pr-4">Finished</th>
            <th>Last seen</th>
          </tr>
        </thead>
        <tbody>
          {teams?.map((team) => (
            <tr key={team.teamId} className="border-b border-parchment-100/10">
              <td className="py-2 pr-4">{team.teamName}</td>
              <td className="pr-4">{team.currentStopId ?? 'Hunt complete'}</td>
              <td className="pr-4">{team.cleanTileIndexes.length}/8</td>
              <td className="pr-4">{team.collectedLetterIndexes.length}/6</td>
              <td className="pr-4">{team.finishedAt ? new Date(team.finishedAt).toLocaleTimeString() : '—'}</td>
              <td>
                {team.lastLocation
                  ? `${team.lastLocation.lat.toFixed(4)}, ${team.lastLocation.lng.toFixed(4)} (${new Date(team.lastLocation.at).toLocaleTimeString()})`
                  : 'no signal'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
