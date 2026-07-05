const BYPASS_GEOFENCE_KEY = 'burning-truth/dev-bypass-geofence';

/** Dev-only escape hatch (see /dev) for testing the full loop on one machine without walking to every stop. */
export function getDevBypassGeofence(): boolean {
  return import.meta.env.DEV && localStorage.getItem(BYPASS_GEOFENCE_KEY) === '1';
}

export function setDevBypassGeofence(value: boolean): void {
  localStorage.setItem(BYPASS_GEOFENCE_KEY, value ? '1' : '0');
}
