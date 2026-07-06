export interface TeamRow {
  id: string;
  name: string;
  seal_id: string;
  passcode_hash: string;
  field_order: string;
  solved_location_ids: string;
  stop_solved_at: string;
  clean_tile_indexes: string;
  collected_letter_indexes: string;
  finale_complete: number;
  started_at: string;
  finished_at: string | null;
  last_lat: number | null;
  last_lng: number | null;
  last_location_at: string | null;
  is_dev: number;
}

export interface PlayerRow {
  id: string;
  team_id: string;
  name: string;
  created_at: string;
}

/** What the client (and SSE stream) sees — never the passcode hash. */
export interface TeamState {
  teamId: string;
  teamName: string;
  sealId: string;
  fieldOrder: string[];
  currentStopId: string | null;
  solvedLocationIds: string[];
  cleanTileIndexes: number[];
  collectedLetterIndexes: number[];
  finaleComplete: boolean;
  startedAt: string;
  finishedAt: string | null;
  lastLocation: { lat: number; lng: number; at: string } | null;
  /** Hidden from the public join list/leaderboard and from "Clear all teams" — see createDevTeam. */
  isDev: boolean;
}

export interface PlayerDTO {
  playerId: string;
  playerName: string;
}
