import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/** Passcode hashing via scrypt (no extra dependency) — stored as "salt:hash" hex. */
export function hashPasscode(passcode: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(passcode, salt, 64);
  return `${salt.toString('hex')}:${derived.toString('hex')}`;
}

export function verifyPasscode(passcode: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(passcode, salt, 64);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
