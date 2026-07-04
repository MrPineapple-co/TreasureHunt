import { locations, type Location } from '@/data/route.config';

export function getLocation(id: string): Location | undefined {
  return locations.find((l) => l.id === id);
}

/** Solved locations, in the order the team solved them (server preserves solve order). */
export function getRestoredLocations(solvedLocationIds: string[]): Location[] {
  return solvedLocationIds.map(getLocation).filter((l): l is Location => Boolean(l));
}
