// Deliberately a relative import (not the `@/` alias): this module is
// imported both by Vite (which resolves `@/`) and directly by the server
// via tsx (which doesn't), so it has to resolve under plain Node rules too.
import { locations } from '../data/route.config';

export const GALLERY_ID = 'gallery';
export const SPA_ID = 'spa';

/** The 7 stops every team gets in their own shuffled order. Everything except the gallery gate and the finale. */
export const FIELD_STOP_IDS: string[] = locations.filter((l) => l.id !== GALLERY_ID && l.id !== SPA_ID).map((l) => l.id);

/**
 * The one stop a team can currently act on: the next unsolved field stop in
 * their random order; once all field tiles are clean, the gallery; once the
 * gallery is solved, the spa (finale); once the finale is complete, none.
 * Pure so both the server (authoritative) and the client (tests, offline
 * preview) can share the exact same rule.
 */
export function deriveCurrentStopId(
  fieldOrder: string[],
  solvedLocationIds: string[],
  cleanTileCount: number,
  finaleComplete: boolean,
): string | null {
  const nextField = fieldOrder.find((id) => !solvedLocationIds.includes(id));
  if (nextField) return nextField;
  if (!solvedLocationIds.includes(GALLERY_ID)) {
    return cleanTileCount >= FIELD_STOP_IDS.length ? GALLERY_ID : null;
  }
  if (!finaleComplete) return SPA_ID;
  return null;
}

/** The finale (Scrambler) only opens once every tile is clean and every letter is collected. */
export function isFinaleReady(cleanTileCount: number, letterCount: number): boolean {
  return cleanTileCount === 8 && letterCount === 6;
}

export interface RankableTeam {
  cleanTileIndexes: number[];
  startedAt: string;
  finishedAt: string | null;
}

/**
 * Leaderboard order: most tiles solved first; ties broken by least elapsed
 * time (finished teams use their finish time, in-progress teams use `now`).
 * Generic + structurally typed so both the server's and the client's own
 * TeamState shapes satisfy it without either importing the other's type.
 */
export function rankTeams<T extends RankableTeam>(teams: T[], nowMs: number): T[] {
  return [...teams].sort((a, b) => {
    const tileDiff = b.cleanTileIndexes.length - a.cleanTileIndexes.length;
    if (tileDiff !== 0) return tileDiff;
    const elapsed = (team: RankableTeam) => (team.finishedAt ? Date.parse(team.finishedAt) : nowMs) - Date.parse(team.startedAt);
    return elapsed(a) - elapsed(b);
  });
}
