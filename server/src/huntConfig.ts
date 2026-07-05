import { locations, puzzles, huntRoute, type Location, type Puzzle } from '../../web/src/data/route.config';
import { FIELD_STOP_IDS, GALLERY_ID, SPA_ID, deriveCurrentStopId, rankTeams } from '../../web/src/lib/hunt';

/**
 * Single source of truth stays web/src/data — the server imports it
 * directly (via tsx) rather than duplicating content or gating logic.
 */
export { locations, puzzles, huntRoute, FIELD_STOP_IDS, GALLERY_ID, SPA_ID, deriveCurrentStopId, rankTeams };

export function getLocation(id: string): Location | undefined {
  return locations.find((l) => l.id === id);
}

export function getPuzzleForLocation(location: Location): Puzzle | undefined {
  return puzzles.find((p) => p.id === location.puzzleId);
}
