import { describe, expect, it } from 'vitest';
import { angleFromCenter, angleToHour, angleToMinute, formatClockAnswer } from './clockMath';

describe('angleFromCenter', () => {
  it('reads 0 deg straight up (12 o\'clock)', () => {
    expect(angleFromCenter(0, -1)).toBeCloseTo(0);
  });
  it('reads 90 deg to the right (3 o\'clock)', () => {
    expect(angleFromCenter(1, 0)).toBeCloseTo(90);
  });
  it('reads 180 deg straight down (6 o\'clock)', () => {
    expect(angleFromCenter(0, 1)).toBeCloseTo(180);
  });
  it('reads 270 deg to the left (9 o\'clock)', () => {
    expect(angleFromCenter(-1, 0)).toBeCloseTo(270);
  });
});

describe('angleToHour', () => {
  it('snaps 0 deg to 12, not 0', () => {
    expect(angleToHour(0)).toBe(12);
  });
  it('snaps to the nearest hour tick', () => {
    expect(angleToHour(30)).toBe(1);
    expect(angleToHour(240)).toBe(8);
    expect(angleToHour(359)).toBe(12);
  });
});

describe('angleToMinute', () => {
  it('snaps 0 deg to minute 0', () => {
    expect(angleToMinute(0)).toBe(0);
  });
  it('snaps to the nearest minute tick and wraps past 59 back to 0', () => {
    expect(angleToMinute(174)).toBe(29); // 174/6 = 29
    expect(angleToMinute(357)).toBe(0); // rounds up to 60, wraps to 0
  });
});

describe('formatClockAnswer', () => {
  it('zero-pads hour and minute into an HHMM string', () => {
    expect(formatClockAnswer(8, 29)).toBe('0829');
    expect(formatClockAnswer(12, 5)).toBe('1205');
  });
});
