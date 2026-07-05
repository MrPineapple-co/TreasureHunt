import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaderboardApi } from '@/services/leaderboardApi';
import type { TeamState } from '@/services/teamApi';
import { sealOptions } from '@/features/onboarding/seals';
import { Texture } from '@/components/Texture';
import { Dock } from '@/components/Dock';

export function LeaderboardScreen() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<TeamState[] | null>(null);

  useEffect(() => {
    void leaderboardApi.getLeaderboard().then(setTeams);
    return leaderboardApi.subscribeLeaderboard(setTeams);
  }, []);

  const firstToFinishId = teams?.find((t) => t.finaleComplete)?.teamId ?? null;

  return (
    <div className="relative flex h-full flex-col bg-parchment-100">
      <Texture />

      <header className="safe-top z-10 flex items-center gap-3 px-4 py-3">
        <button
          onClick={() => navigate('/map')}
          aria-label="Back to map"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50 shadow-card"
        >
          <span className="text-ink-700">←</span>
        </button>
        <h1 className="font-display text-2xl text-ink-900">Leaderboard</h1>
      </header>

      <main className="z-10 flex-1 space-y-3 overflow-y-auto px-4 pb-28">
        {teams === null && <p className="mt-10 text-center text-sm italic text-ink-500">Loading…</p>}
        {teams?.length === 0 && <p className="mt-10 text-center text-sm italic text-ink-500">No teams yet.</p>}

        {teams?.map((team, i) => {
          const seal = sealOptions.find((s) => s.id === team.sealId) ?? sealOptions[0];
          const isFirstToFinish = team.teamId === firstToFinishId;
          return (
            <div
              key={team.teamId}
              className="flex items-center gap-3 rounded-md border border-ink-400/20 bg-parchment-50 p-3 shadow-card"
            >
              <span className="w-6 text-center font-display text-lg text-ink-700">{i + 1}</span>
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: seal.color }} />
              <div className="flex-1">
                <p className="font-display text-base text-ink-900">{team.teamName}</p>
                <p className="text-xs text-ink-500">
                  {team.cleanTileIndexes.length}/8 tiles · {team.collectedLetterIndexes.length}/6 letters
                </p>
              </div>
              {isFirstToFinish && (
                <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] uppercase tracking-widest text-gold-600">
                  First to finish
                </span>
              )}
              {!isFirstToFinish && team.finaleComplete && (
                <span className="rounded-full bg-ink-400/10 px-2 py-0.5 text-[10px] uppercase tracking-widest text-ink-500">
                  Finished
                </span>
              )}
            </div>
          );
        })}
      </main>

      <Dock />
    </div>
  );
}
