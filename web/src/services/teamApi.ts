/** Thin fetch wrapper around /server's team API. Vite proxies /api to the server in dev; same-origin in prod. */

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
}

export interface AuthedTeam {
  playerId: string;
  playerName: string;
  state: TeamState;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((body as { error?: string }).error ?? 'Request failed', res.status);
  return body as T;
}

export const teamApi = {
  createTeam(teamName: string, passcode: string, sealId: string, playerName: string) {
    return request<AuthedTeam>('/teams', {
      method: 'POST',
      body: JSON.stringify({ teamName, passcode, sealId, playerName }),
    });
  },

  joinTeam(teamName: string, passcode: string, playerName: string) {
    return request<AuthedTeam>('/teams/join', {
      method: 'POST',
      body: JSON.stringify({ teamName, passcode, playerName }),
    });
  },

  getState(teamId: string, playerId: string) {
    return request<TeamState>(`/teams/${teamId}/state?playerId=${encodeURIComponent(playerId)}`);
  },

  submitAnswer(teamId: string, playerId: string, locationId: string, answer: string, followUpAnswer?: string) {
    return request<TeamState>(`/teams/${teamId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ playerId, locationId, answer, followUpAnswer }),
    });
  },

  submitFinale(teamId: string, playerId: string) {
    return request<TeamState>(`/teams/${teamId}/finale`, {
      method: 'POST',
      body: JSON.stringify({ playerId }),
    });
  },

  updateLocation(teamId: string, playerId: string, lat: number, lng: number) {
    return request<TeamState>(`/teams/${teamId}/location`, {
      method: 'POST',
      body: JSON.stringify({ playerId, lat, lng }),
    });
  },

  /** Opens an SSE connection; returns an unsubscribe function. */
  subscribe(teamId: string, playerId: string, onState: (state: TeamState) => void): () => void {
    const source = new EventSource(`/api/teams/${teamId}/stream?playerId=${encodeURIComponent(playerId)}`);
    source.onmessage = (event) => {
      onState(JSON.parse(event.data) as TeamState);
    };
    return () => source.close();
  },
};
