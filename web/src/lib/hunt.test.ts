import { describe, expect, it } from 'vitest';
import { deriveCurrentStopId, FIELD_STOP_IDS, GALLERY_ID, isFinaleReady, rankTeams, SPA_ID, type RankableTeam } from './hunt';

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

describe('rankTeams', () => {
  const now = Date.parse('2026-01-01T12:00:00.000Z');
  function team(name: string, tiles: number, startedAt: string, finishedAt: string | null = null): RankableTeam & { name: string } {
    return { name, cleanTileIndexes: Array.from({ length: tiles }, (_, i) => i), startedAt, finishedAt };
  }

  it('ranks more tiles solved above fewer, regardless of time', () => {
    const teams = [
      team('slow-but-ahead', 8, '2026-01-01T00:00:00.000Z'),
      team('fast-but-behind', 3, '2026-01-01T11:59:00.000Z'),
    ];
    expect(rankTeams(teams, now).map((t) => t.name)).toEqual(['slow-but-ahead', 'fast-but-behind']);
  });

  it('breaks a tile-count tie by less elapsed time', () => {
    const teams = [
      team('started-earlier', 4, '2026-01-01T00:00:00.000Z'), // 12h elapsed
      team('started-later', 4, '2026-01-01T10:00:00.000Z'), // 2h elapsed
    ];
    expect(rankTeams(teams, now).map((t) => t.name)).toEqual(['started-later', 'started-earlier']);
  });

  it('puts the first team to finish (least elapsed time to finishedAt) at the top among equal tile counts', () => {
    const teams = [
      team('finished-slower', 8, '2026-01-01T00:00:00.000Z', '2026-01-01T06:00:00.000Z'), // 6h
      team('finished-faster', 8, '2026-01-01T00:00:00.000Z', '2026-01-01T02:00:00.000Z'), // 2h
    ];
    expect(rankTeams(teams, now).map((t) => t.name)).toEqual(['finished-faster', 'finished-slower']);
  });

  it('does not mutate the input array', () => {
    const teams = [team('a', 1, '2026-01-01T00:00:00.000Z'), team('b', 8, '2026-01-01T00:00:00.000Z')];
    const copy = [...teams];
    rankTeams(teams, now);
    expect(teams).toEqual(copy);
  });
});
