import { randomUUID } from 'node:crypto';
import { db } from '../db';
import { hashPasscode, verifyPasscode } from '../lib/hash';
import { isCorrectAnswer } from '../../../web/src/lib/answer';
import { FIELD_STOP_IDS, GALLERY_ID, SPA_ID, deriveCurrentStopId, getLocation, getPuzzleForLocation, rankTeams } from '../huntConfig';
import { publishLeaderboard, publishTeamState } from './events';
import type { PlayerRow, TeamRow, TeamState } from './types';

export class TeamError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function rowToState(row: TeamRow): TeamState {
  const fieldOrder = JSON.parse(row.field_order) as string[];
  const solvedLocationIds = JSON.parse(row.solved_location_ids) as string[];
  const cleanTileIndexes = JSON.parse(row.clean_tile_indexes) as number[];
  const collectedLetterIndexes = JSON.parse(row.collected_letter_indexes) as number[];
  const finaleComplete = Boolean(row.finale_complete);

  return {
    teamId: row.id,
    teamName: row.name,
    sealId: row.seal_id,
    fieldOrder,
    currentStopId: deriveCurrentStopId(fieldOrder, solvedLocationIds, cleanTileIndexes.length, finaleComplete),
    solvedLocationIds,
    cleanTileIndexes,
    collectedLetterIndexes,
    finaleComplete,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    lastLocation:
      row.last_lat !== null && row.last_lng !== null && row.last_location_at
        ? { lat: row.last_lat, lng: row.last_lng, at: row.last_location_at }
        : null,
    isDev: Boolean(row.is_dev),
  };
}

function getTeamRow(teamId: string): TeamRow {
  const row = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId) as TeamRow | undefined;
  if (!row) throw new TeamError('Team not found', 404);
  return row;
}

function getPlayerRow(playerId: string): PlayerRow {
  const row = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as PlayerRow | undefined;
  if (!row) throw new TeamError('Player not found', 404);
  return row;
}

function insertPlayer(teamId: string, name: string): string {
  const id = randomUUID();
  db.prepare('INSERT INTO players (id, team_id, name, created_at) VALUES (?, ?, ?, ?)').run(
    id,
    teamId,
    name.trim(),
    new Date().toISOString(),
  );
  return id;
}

export function createTeam(name: string, passcode: string, sealId: string, playerName: string, isDev = false) {
  const trimmedName = name.trim();
  if (trimmedName.length < 2) throw new TeamError('Team name too short', 400);
  if (!/^\d{4}$/.test(passcode)) throw new TeamError('Passcode must be 4 digits', 400);

  const existing = db.prepare('SELECT id FROM teams WHERE name = ? COLLATE NOCASE').get(trimmedName);
  if (existing) throw new TeamError('Team name already taken', 409);

  const id = randomUUID();
  const fieldOrder = shuffle(FIELD_STOP_IDS);
  db.prepare(
    `INSERT INTO teams (id, name, seal_id, passcode_hash, field_order, started_at, is_dev)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, trimmedName, sealId, hashPasscode(passcode), JSON.stringify(fieldOrder), new Date().toISOString(), isDev ? 1 : 0);

  const playerId = insertPlayer(id, playerName);
  broadcastLeaderboard();
  return { playerId, state: rowToState(getTeamRow(id)) };
}

const DEV_TEAM_NAME = 'Dev Team';
const DEV_TEAM_PASSCODE = '0000';

/** Creates the hidden dev team if it doesn't already exist (idempotent), or returns its current state. */
export function createDevTeam(): { created: boolean; passcode: string | null; state: TeamState } {
  const existing = db.prepare('SELECT * FROM teams WHERE name = ? COLLATE NOCASE').get(DEV_TEAM_NAME) as TeamRow | undefined;
  if (existing) {
    return { created: false, passcode: null, state: rowToState(existing) };
  }
  const { state } = createTeam(DEV_TEAM_NAME, DEV_TEAM_PASSCODE, 'umber', 'Admin', true);
  return { created: true, passcode: DEV_TEAM_PASSCODE, state };
}

export function joinTeam(name: string, passcode: string, playerName: string) {
  const row = db.prepare('SELECT * FROM teams WHERE name = ? COLLATE NOCASE').get(name.trim()) as TeamRow | undefined;
  if (!row || !verifyPasscode(passcode, row.passcode_hash)) {
    throw new TeamError('Team name or passcode is incorrect', 401);
  }
  const playerId = insertPlayer(row.id, playerName);
  return { playerId, state: rowToState(row) };
}

export function getTeamState(teamId: string): TeamState {
  return rowToState(getTeamRow(teamId));
}

export function listTeamStates(): TeamState[] {
  const rows = db.prepare('SELECT * FROM teams').all() as TeamRow[];
  return rows.map(rowToState);
}

export function getLeaderboard(): TeamState[] {
  return rankTeams(listTeamStates(), Date.now());
}

/** Same ranking, but with dev/test teams stripped out — for the player-facing leaderboard and the join-team picker. */
export function getPublicLeaderboard(): TeamState[] {
  return getLeaderboard().filter((t) => !t.isDev);
}

function broadcastLeaderboard() {
  publishLeaderboard(getLeaderboard());
}

export function requirePlayerOnTeam(teamId: string, playerId: string): PlayerRow {
  const player = getPlayerRow(playerId);
  if (player.team_id !== teamId) throw new TeamError('Player is not on this team', 403);
  return player;
}

export interface SubmitAnswerInput {
  teamId: string;
  playerId: string;
  locationId: string;
  answer: string;
  followUpAnswer?: string;
}

export function submitAnswer({ teamId, playerId, locationId, answer, followUpAnswer }: SubmitAnswerInput): TeamState {
  requirePlayerOnTeam(teamId, playerId);
  const row = getTeamRow(teamId);
  const state = rowToState(row);

  if (state.currentStopId !== locationId) {
    throw new TeamError('That stop is not currently open for this team', 409);
  }
  if (locationId === SPA_ID) {
    // Spa has no answer step — see submitFinale for how the finale completes.
    throw new TeamError('The finale does not use this endpoint', 400);
  }

  const location = getLocation(locationId);
  const puzzle = location ? getPuzzleForLocation(location) : undefined;
  if (!location || !puzzle) throw new TeamError('Unknown stop', 400);

  if (!isCorrectAnswer(answer, puzzle.answer)) {
    throw new TeamError('Incorrect answer', 422);
  }
  if (puzzle.followUpQuestion && !isCorrectAnswer(followUpAnswer ?? '', puzzle.followUpQuestion.answer)) {
    throw new TeamError('Incorrect follow-up answer', 422);
  }

  const solvedLocationIds = state.solvedLocationIds.includes(locationId)
    ? state.solvedLocationIds
    : [...state.solvedLocationIds, locationId];
  const cleanTileIndexes =
    location.tileIndex >= 0 && !state.cleanTileIndexes.includes(location.tileIndex)
      ? [...state.cleanTileIndexes, location.tileIndex].sort((a, b) => a - b)
      : state.cleanTileIndexes;
  const collectedLetterIndexes =
    location.letterIndex !== undefined && !state.collectedLetterIndexes.includes(location.letterIndex)
      ? [...state.collectedLetterIndexes, location.letterIndex].sort((a, b) => a - b)
      : state.collectedLetterIndexes;

  const stopSolvedAt = JSON.parse(row.stop_solved_at) as Record<string, string>;
  stopSolvedAt[locationId] = new Date().toISOString();

  db.prepare(
    `UPDATE teams SET solved_location_ids = ?, clean_tile_indexes = ?, collected_letter_indexes = ?, stop_solved_at = ? WHERE id = ?`,
  ).run(
    JSON.stringify(solvedLocationIds),
    JSON.stringify(cleanTileIndexes),
    JSON.stringify(collectedLetterIndexes),
    JSON.stringify(stopSolvedAt),
    teamId,
  );

  const next = getTeamState(teamId);
  publishTeamState(teamId, next);
  broadcastLeaderboard();
  return next;
}

/** Un-solves everything for a team (keeps its field_order/seal/name) so a tester can replay any stop repeatedly. */
export function resetProgress(teamId: string, playerId: string): TeamState {
  requirePlayerOnTeam(teamId, playerId);
  db.prepare(
    `UPDATE teams SET solved_location_ids = '[]', clean_tile_indexes = '[]', collected_letter_indexes = '[]',
     stop_solved_at = '{}', finale_complete = 0, finished_at = NULL WHERE id = ?`,
  ).run(teamId);
  const next = getTeamState(teamId);
  publishTeamState(teamId, next);
  broadcastLeaderboard();
  return next;
}

export function submitFinale(teamId: string, playerId: string): TeamState {
  requirePlayerOnTeam(teamId, playerId);
  const state = getTeamState(teamId);
  if (state.currentStopId !== SPA_ID) throw new TeamError('The finale is not open for this team yet', 409);

  db.prepare('UPDATE teams SET finale_complete = 1, finished_at = ? WHERE id = ?').run(new Date().toISOString(), teamId);
  const next = getTeamState(teamId);
  publishTeamState(teamId, next);
  broadcastLeaderboard();
  return next;
}

export function deleteTeam(teamId: string): void {
  getTeamRow(teamId); // 404s if it doesn't exist
  db.prepare('DELETE FROM players WHERE team_id = ?').run(teamId);
  db.prepare('DELETE FROM teams WHERE id = ?').run(teamId);
  broadcastLeaderboard();
}

/** Deletes every non-dev team (and their players) — the hidden dev team survives so testing setup doesn't need repeating. */
export function deleteAllTeams(): void {
  db.prepare('DELETE FROM players WHERE team_id IN (SELECT id FROM teams WHERE is_dev = 0)').run();
  db.prepare('DELETE FROM teams WHERE is_dev = 0').run();
  broadcastLeaderboard();
}

export function updateLocation(teamId: string, playerId: string, lat: number, lng: number): TeamState {
  requirePlayerOnTeam(teamId, playerId);
  db.prepare('UPDATE teams SET last_lat = ?, last_lng = ?, last_location_at = ? WHERE id = ?').run(
    lat,
    lng,
    new Date().toISOString(),
    teamId,
  );
  const next = getTeamState(teamId);
  publishTeamState(teamId, next);
  broadcastLeaderboard();
  return next;
}
