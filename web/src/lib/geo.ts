import type { LatLng } from '@/data/route.config';

const EARTH_RADIUS_M = 6371000;

/** Default radius (meters) a device must be within to unlock a stop's puzzle, if the stop doesn't set its own. */
export const DEFAULT_GEOFENCE_RADIUS_M = 40;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Great-circle distance between two points, in meters (haversine). */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** Rough walking ETA assuming ~1.3 m/s (average adult walking pace). */
export function walkingEtaMinutes(meters: number): number {
  const metersPerMinute = 1.3 * 60;
  return Math.max(1, Math.round(meters / metersPerMinute));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function googleMapsDirectionsUrl(destination: LatLng): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}&travelmode=walking`;
}
