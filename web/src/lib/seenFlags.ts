/** One-time "has this player already seen X" flags — the intro, coach marks, one-shot reward cards. */
const PREFIX = 'burning-truth/seen/';

export function hasSeen(key: string): boolean {
  return localStorage.getItem(PREFIX + key) === '1';
}

export function markSeen(key: string): void {
  localStorage.setItem(PREFIX + key, '1');
}

export function clearSeen(key: string): void {
  localStorage.removeItem(PREFIX + key);
}
