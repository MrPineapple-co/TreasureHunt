import { useMemo } from 'react';
import type { Location } from '@/data/route.config';
import { usePlayerLocation } from '@/features/map/usePlayerLocation';
import { distanceMeters, DEFAULT_GEOFENCE_RADIUS_M } from '@/lib/geo';
import { getDevBypassGeofence } from '@/lib/devFlags';

export interface GeofenceStatus {
  /** True once the device is close enough (or the dev bypass is on) to unlock the puzzle. */
  withinRange: boolean;
  /** Straight-line distance to the stop, or null while no location fix is available. */
  distanceMeters: number | null;
  radiusMeters: number;
}

/** Live (re-checks as the device moves) distance gate for a stop's puzzle. Safe to call with `undefined` (unknown route). */
export function useGeofence(location: Location | undefined): GeofenceStatus {
  const bypass = getDevBypassGeofence();
  // Skip watching real geolocation entirely while bypassed, so testing via
  // /dev never triggers the browser's location permission prompt.
  const position = usePlayerLocation(!bypass);
  const radiusMeters = location?.geofenceRadius ?? DEFAULT_GEOFENCE_RADIUS_M;

  return useMemo(() => {
    if (!location) return { withinRange: false, distanceMeters: null, radiusMeters };
    if (bypass) {
      return { withinRange: true, distanceMeters: position ? distanceMeters(position, location.coords) : null, radiusMeters };
    }
    if (!position) return { withinRange: false, distanceMeters: null, radiusMeters };
    const meters = distanceMeters(position, location.coords);
    return { withinRange: meters <= radiusMeters, distanceMeters: meters, radiusMeters };
  }, [bypass, position, location, radiusMeters]);
}
