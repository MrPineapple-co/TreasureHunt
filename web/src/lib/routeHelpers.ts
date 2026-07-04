import { huntRoute, locations, type Location, type TeamRoute } from '@/data/route.config';

/** Any team not explicitly listed in route.config.ts teams[] gets the full chain, in config order. */
export function getDefaultTeamRoute(teamId: string): TeamRoute {
  return {
    teamId,
    orderedLocationIds: locations.map((l) => l.id),
    startIndex: 0,
  };
}

export function resolveTeamRoute(teamId: string): TeamRoute {
  return huntRoute.teams.find((t) => t.teamId === teamId) ?? getDefaultTeamRoute(teamId);
}

export function getLocation(id: string): Location | undefined {
  return locations.find((l) => l.id === id);
}

/** A location is visible on the map once its prerequisite stop is solved and any tile-count gate is met. */
export function isLocationUnlocked(location: Location, solvedLocationIds: string[], cleanTileCount: number): boolean {
  if (location.unlockedBy && !solvedLocationIds.includes(location.unlockedBy)) return false;
  if (location.requiresTileCount !== undefined && cleanTileCount < location.requiresTileCount) return false;
  return true;
}

/** The next stop a team should walk to: first unsolved, unlocked location in their route order. */
export function getCurrentTarget(route: TeamRoute, solvedLocationIds: string[], cleanTileCount: number): Location | undefined {
  const ordered = route.orderedLocationIds.slice(route.startIndex);
  for (const id of ordered) {
    if (solvedLocationIds.includes(id)) continue;
    const location = getLocation(id);
    if (!location) continue;
    if (!isLocationUnlocked(location, solvedLocationIds, cleanTileCount)) return undefined;
    return location;
  }
  return undefined;
}

export function getRestoredLocations(route: TeamRoute, solvedLocationIds: string[]): Location[] {
  return route.orderedLocationIds
    .filter((id) => solvedLocationIds.includes(id))
    .map(getLocation)
    .filter((l): l is Location => Boolean(l));
}
