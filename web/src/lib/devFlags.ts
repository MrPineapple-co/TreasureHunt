const BYPASS_GEOFENCE_KEY = 'burning-truth/dev-bypass-geofence';

/**
 * Escape hatch for testing the full loop without walking to every stop.
 * /dev itself is gated by ADMIN_KEY at runtime (see AdminGate), so this no
 * longer needs (or should have) an import.meta.env.DEV check on top — that
 * previously made the toggle silently do nothing in production builds,
 * which is exactly where /dev is actually used for on-site testing now.
 */
export function getDevBypassGeofence(): boolean {
  return localStorage.getItem(BYPASS_GEOFENCE_KEY) === '1';
}

export function setDevBypassGeofence(value: boolean): void {
  localStorage.setItem(BYPASS_GEOFENCE_KEY, value ? '1' : '0');
}
