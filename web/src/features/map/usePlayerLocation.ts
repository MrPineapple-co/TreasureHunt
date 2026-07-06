import { useEffect, useState } from 'react';
import type { LatLng } from '@/data/route.config';

/**
 * Watches the browser geolocation API; null until a fix is available or if
 * permission is denied. Pass `enabled: false` to skip watching entirely
 * (and so never trigger the permission prompt) — used by useGeofence when
 * the dev bypass is on, since real location isn't needed to test a stop.
 */
export function usePlayerLocation(enabled = true): LatLng | null {
  const [position, setPosition] = useState<LatLng | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (!('geolocation' in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setPosition(null),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [enabled]);

  return position;
}
