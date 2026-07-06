import { useEffect, useState } from 'react';
import { AdminGate } from '@/components/AdminGate';
import { monitorApi } from '@/services/leaderboardApi';
import type { TeamState } from '@/services/teamApi';

/**
 * Live view of every team for whoever is running the event on-site, with
 * controls to clear test/mistaken teams. Not linked from anywhere in the
 * player-facing UI — reach it by typing /monitor and the ADMIN_KEY the
 * server was started with.
 */
export function MonitorScreen() {
  return <AdminGate title="Organizer Monitor">{(authedKey) => <MonitorTable adminKey={authedKey} />}</AdminGate>;
}

function MonitorTable({ adminKey }: { adminKey: string }) {
  const [teams, setTeams] = useState<TeamState[] | null>(null);
  const [busyTeamId, setBusyTeamId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return monitorApi.subscribeMonitor(adminKey, setTeams);
  }, [adminKey]);

  async function handleDeleteTeam(team: TeamState) {
    if (!confirm(`Delete "${team.teamName}"? This removes the team and its players — cannot be undone.`)) return;
    setBusyTeamId(team.teamId);
    setError(null);
    try {
      await monitorApi.deleteTeam(adminKey, team.teamId);
      // The server broadcasts an updated leaderboard on delete, but drop it locally too so it's instant.
      setTeams((prev) => prev?.filter((t) => t.teamId !== team.teamId) ?? prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete team');
    } finally {
      setBusyTeamId(null);
    }
  }

  async function handleClearAll() {
    if (!teams?.length) return;
    if (!confirm(`Delete all ${teams.length} teams and their players? This cannot be undone.`)) return;
    setError(null);
    try {
      await monitorApi.deleteAllTeams(adminKey);
      setTeams([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear teams');
    }
  }

  return (
    <div className="h-full overflow-auto bg-ink-900 p-4 text-parchment-50">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl">Organizer Monitor</h1>
        <button
          onClick={handleClearAll}
          disabled={!teams?.length}
          className="rounded-sm border border-oxblood-400/50 px-3 py-1.5 text-xs uppercase tracking-widest text-oxblood-400 disabled:opacity-40"
        >
          Clear all teams
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-oxblood-400">{error}</p>}

      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-parchment-100/20 text-xs uppercase tracking-widest text-parchment-100/50">
            <th className="py-2 pr-4">Team</th>
            <th className="pr-4">Current stop</th>
            <th className="pr-4">Tiles</th>
            <th className="pr-4">Letters</th>
            <th className="pr-4">Finished</th>
            <th className="pr-4">Last seen</th>
            <th></th>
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
              <td className="pr-4">
                {team.lastLocation ? (
                  <a
                    href={`https://www.google.com/maps?q=${team.lastLocation.lat},${team.lastLocation.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2"
                  >
                    {team.lastLocation.lat.toFixed(4)}, {team.lastLocation.lng.toFixed(4)}
                  </a>
                ) : (
                  'no signal'
                )}
                {team.lastLocation && (
                  <span className="ml-1 text-xs text-parchment-100/50">
                    ({new Date(team.lastLocation.at).toLocaleTimeString()})
                  </span>
                )}
              </td>
              <td>
                <button
                  onClick={() => handleDeleteTeam(team)}
                  disabled={busyTeamId === team.teamId}
                  className="rounded-sm border border-oxblood-400/40 px-2 py-1 text-xs uppercase tracking-widest text-oxblood-400 disabled:opacity-40"
                >
                  {busyTeamId === team.teamId ? '…' : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
