import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { env } from '../env';

fs.mkdirSync(path.dirname(env.DB_PATH), { recursive: true });

export const db = new Database(env.DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS teams (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    seal_id TEXT NOT NULL,
    passcode_hash TEXT NOT NULL,
    field_order TEXT NOT NULL,
    solved_location_ids TEXT NOT NULL DEFAULT '[]',
    stop_solved_at TEXT NOT NULL DEFAULT '{}',
    clean_tile_indexes TEXT NOT NULL DEFAULT '[]',
    collected_letter_indexes TEXT NOT NULL DEFAULT '[]',
    finale_complete INTEGER NOT NULL DEFAULT 0,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    last_lat REAL,
    last_lng REAL,
    last_location_at TEXT,
    is_dev INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    team_id TEXT NOT NULL REFERENCES teams(id),
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_players_team ON players(team_id);
`);

// Migration for DBs created before is_dev existed — CREATE TABLE IF NOT EXISTS above
// doesn't add columns to an already-existing table.
const teamsColumns = db.prepare('PRAGMA table_info(teams)').all() as { name: string }[];
if (!teamsColumns.some((c) => c.name === 'is_dev')) {
  db.exec('ALTER TABLE teams ADD COLUMN is_dev INTEGER NOT NULL DEFAULT 0');
}
