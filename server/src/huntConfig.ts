import { locations, puzzles, huntRoute, type Location, type Puzzle } from '../../web/src/data/route.config';

/**
 * Single source of truth stays web/src/data/route.config.ts — the server
 * imports it directly (via tsx) rather than duplicating content.
 */
export { locations, puzzles, huntRoute };

export function getLocation(id: string): Location | undefined {
  return locations.find((l) => l.id === id);
}

export function getPuzzleForLocation(location: Location): Puzzle | undefined {
  return puzzles.find((p) => p.id === location.puzzleId);
}

/** The 7 stops that get a per-team shuffled order: everything except the gallery (tile-count gated) and the spa (finale). */
export const FIELD_STOP_IDS: string[] = locations
  .filter((l) => l.requiresTileCount === undefined && l.tileIndex >= 0)
  .map((l) => l.id);

export const GALLERY_ID = 'gallery';
export const SPA_ID = 'spa';
