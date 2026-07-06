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
  return <AdminGate title="Organizer Monitor">{(authedKey) => <MonitorPanel adminKey={authedKey} />}</AdminGate>;
}

function MonitorPanel({ adminKey }: { adminKey: string }) {
  const [teams, setTeams] = useState<TeamState[] | null>(null);
  const [busyTeamId, setBusyTeamId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [devPasscodeReveal, setDevPasscodeReveal] = useState<string | null>(null);
  const [creatingDevTeam, setCreatingDevTeam] = useState(false);

  useEffect(() => {
    return monitorApi.subscribeMonitor(adminKey, setTeams);
  }, [adminKey]);

  const playerTeams = teams?.filter((t) => !t.isDev) ?? null;
  const devTeams = teams?.filter((t) => t.isDev) ?? null;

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
    if (!playerTeams?.length) return;
    if (!confirm(`Delete all ${playerTeams.length} player teams and their players? The dev team is kept. This cannot be undone.`))
      return;
    setError(null);
    try {
      await monitorApi.deleteAllTeams(adminKey);
      setTeams((prev) => prev?.filter((t) => t.isDev) ?? prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear teams');
    }
  }

  async function handleCreateDevTeam() {
    setCreatingDevTeam(true);
    setError(null);
    try {
      const result = await monitorApi.createDevTeam(adminKey);
      if (result.passcode) setDevPasscodeReveal(result.passcode);
      setTeams((prev) => {
        if (!prev) return prev;
        return prev.some((t) => t.teamId === result.state.teamId)
          ? prev.map((t) => (t.teamId === result.state.teamId ? result.state : t))
          : [...prev, result.state];
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create dev team');
    } finally {
      setCreatingDevTeam(false);
    }
  }

  return (
    <div className="h-full overflow-auto bg-ink-900 p-4 text-parchment-50">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl">Organizer Monitor</h1>
        <button
          onClick={handleClearAll}
          disabled={!playerTeams?.length}
          className="rounded-sm border border-oxblood-400/50 px-3 py-1.5 text-xs uppercase tracking-widest text-oxblood-400 disabled:opacity-40"
        >
          Clear all teams
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-oxblood-400">{error}</p>}
      {devPasscodeReveal && (
        <p className="mb-3 text-sm text-gold-400">
          Dev Team created — passcode <strong>{devPasscodeReveal}</strong> (won&rsquo;t be shown again, but it&rsquo;s always
          0000).
        </p>
      )}

      <section className="mb-8">
        <h2 className="mb-2 text-xs uppercase tracking-widest text-parchment-100/50">Player teams</h2>
        <TeamTable teams={playerTeams} busyTeamId={busyTeamId} onDelete={handleDeleteTeam} emptyLabel="No player teams yet." />
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-widest text-parchment-100/50">Dev / test team</h2>
          {devTeams?.length === 0 && (
            <button
              onClick={handleCreateDevTeam}
              disabled={creatingDevTeam}
              className="rounded-sm border border-gold-400/50 px-2 py-1 text-xs uppercase tracking-widest text-gold-400 disabled:opacity-40"
            >
              {creatingDevTeam ? '…' : 'Create dev team'}
            </button>
          )}
        </div>
        <p className="mb-2 text-xs text-parchment-100/50">
          Hidden from the join list and public leaderboard, and survives &ldquo;Clear all teams&rdquo; — join it from onboarding
          with the name &ldquo;Dev Team&rdquo; to test puzzles without affecting real players.
        </p>
        <TeamTable teams={devTeams} busyTeamId={busyTeamId} onDelete={handleDeleteTeam} emptyLabel="No dev team yet." />
      </section>
    </div>
  );
}

function TeamTable({
  teams,
  busyTeamId,
  onDelete,
  emptyLabel,
}: {
  teams: TeamState[] | null;
  busyTeamId: string | null;
  onDelete: (team: TeamState) => void;
  emptyLabel: string;
}) {
  if (teams?.length === 0) {
    return <p className="text-sm italic text-parchment-100/50">{emptyLabel}</p>;
  }

  return (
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
                <span className="ml-1 text-xs text-parchment-100/50">({new Date(team.lastLocation.at).toLocaleTimeString()})</span>
              )}
            </td>
            <td>
              <button
                onClick={() => onDelete(team)}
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
  );
}
