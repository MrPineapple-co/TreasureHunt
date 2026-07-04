import { describe, expect, it } from 'vitest';
import { deriveCurrentStopId, FIELD_STOP_IDS, GALLERY_ID, isFinaleReady, SPA_ID } from './hunt';

const order = ['b', 'a', 'd', 'c', 'g', 'f', 'e'];

describe('deriveCurrentStopId', () => {
  it('starts on the first stop in the team\'s own (random) order', () => {
    expect(deriveCurrentStopId(order, [], 0, false)).toBe('b');
  });

  it('only ever exposes one stop at a time — the next unsolved one in order, not the whole remaining set', () => {
    expect(deriveCurrentStopId(order, ['b'], 1, false)).toBe('a');
    expect(deriveCurrentStopId(order, ['b', 'a'], 2, false)).toBe('d');
  });

  it('ignores solve order that does not match the team order (defensive — server never allows this anyway)', () => {
    // 'd' solved out of turn shouldn't skip 'a', which is still the first unsolved id in order.
    expect(deriveCurrentStopId(order, ['b', 'd'], 2, false)).toBe('a');
  });

  it('stays locked (returns null) once all field stops are solved but tiles have not caught up', () => {
    // Shouldn't happen in practice (solving always cleans the matching tile), but the gate is tile-count based, not just "all solved".
    expect(deriveCurrentStopId(order, order, order.length - 1, false)).toBeNull();
  });

  it('reveals the gallery once all 7 field tiles are clean', () => {
    expect(deriveCurrentStopId(order, order, FIELD_STOP_IDS.length, false)).toBe(GALLERY_ID);
  });

  it('reveals the spa once the gallery is solved', () => {
    expect(deriveCurrentStopId(order, [...order, GALLERY_ID], FIELD_STOP_IDS.length, false)).toBe(SPA_ID);
  });

  it('returns null once the finale is complete', () => {
    expect(deriveCurrentStopId(order, [...order, GALLERY_ID], FIELD_STOP_IDS.length, true)).toBeNull();
  });
});

describe('FIELD_STOP_IDS', () => {
  it('excludes the gallery and spa', () => {
    expect(FIELD_STOP_IDS).not.toContain(GALLERY_ID);
    expect(FIELD_STOP_IDS).not.toContain(SPA_ID);
  });

  it('has exactly 7 field stops', () => {
    expect(FIELD_STOP_IDS).toHaveLength(7);
  });
});

describe('isFinaleReady', () => {
  it('needs all 8 tiles and all 6 letters, not just one or the other', () => {
    expect(isFinaleReady(8, 6)).toBe(true);
    expect(isFinaleReady(7, 6)).toBe(false);
    expect(isFinaleReady(8, 5)).toBe(false);
    expect(isFinaleReady(0, 0)).toBe(false);
  });
});
