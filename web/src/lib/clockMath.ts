/** Degrees clockwise from 12 o'clock (0-360) for a point's offset (dx, dy) from a clock face's center. */
export function angleFromCenter(dx: number, dy: number): number {
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  return deg;
}

/** Snaps a clock-face angle to the nearest hour hand position, 1-12 (never 0). */
export function angleToHour(deg: number): number {
  const h = Math.round(deg / 30) % 12;
  return h === 0 ? 12 : h;
}

/** Snaps a clock-face angle to the nearest minute, 0-59. */
export function angleToMinute(deg: number): number {
  return Math.round(deg / 6) % 60;
}

/** Formats hour (1-12) + minute (0-59) as the 4-digit "HHMM" string puzzle answers expect. */
export function formatClockAnswer(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}${String(minute).padStart(2, '0')}`;
}
