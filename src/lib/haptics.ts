/** Thin wrapper over the Vibration API — silently no-ops where unsupported (iOS Safari, desktop). */
export function vibrate(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

export const haptics = {
  tap: () => vibrate(10),
  unlock: () => vibrate([20, 40, 20, 40, 60]),
  error: () => vibrate([15, 60, 15]),
};
