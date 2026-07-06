import { create } from 'zustand';
import { teamApi, ApiError, type TeamState } from '@/services/teamApi';
import { identityStore } from '@/services/identityStore';

export type SubmitResult = { ok: true } | { ok: false; error: string };

interface ProgressStore {
  hydrated: boolean;
  teamId: string | null;
  playerId: string | null;
  playerName: string | null;
  teamName: string | null;
  /** Plaintext passcode this device used to create/join — shown to invite teammates. Not derivable from server state (only a hash is stored server-side). */
  passcode: string | null;
  sealId: string | null;
  currentStopId: string | null;
  solvedLocationIds: string[];
  cleanTileIndexes: number[];
  collectedLetterIndexes: number[];
  finaleComplete: boolean;
  lastLocation: TeamState['lastLocation'];

  hydrate: () => Promise<void>;
  createTeam: (teamName: string, passcode: string, sealId: string, playerName: string) => Promise<SubmitResult>;
  joinTeam: (teamName: string, passcode: string, playerName: string) => Promise<SubmitResult>;
  submitAnswer: (locationId: string, answer: string, followUpAnswer?: string) => Promise<SubmitResult>;
  submitFinale: () => Promise<SubmitResult>;
  reportLocation: (lat: number, lng: number) => Promise<void>;
  /** Un-solves everything for the current team — for testing, so any stop can be replayed. */
  resetProgress: () => Promise<SubmitResult>;
  reset: () => Promise<void>;
}

const emptyState = {
  teamId: null as string | null,
  playerId: null as string | null,
  playerName: null as string | null,
  teamName: null as string | null,
  passcode: null as string | null,
  sealId: null as string | null,
  currentStopId: null as string | null,
  solvedLocationIds: [] as string[],
  cleanTileIndexes: [] as number[],
  collectedLetterIndexes: [] as number[],
  finaleComplete: false,
  lastLocation: null as TeamState['lastLocation'],
};

/** Module-level (not store state) — one live SSE connection per session, torn down on reset. */
let unsubscribeStream: (() => void) | null = null;

function startStream(teamId: string, playerId: string, apply: (state: TeamState) => void) {
  unsubscribeStream?.();
  unsubscribeStream = teamApi.subscribe(teamId, playerId, apply);
}

function stopStream() {
  unsubscribeStream?.();
  unsubscribeStream = null;
}

export const useProgressStore = create<ProgressStore>((set, get) => {
  function applyState(state: TeamState) {
    set({
      teamId: state.teamId,
      teamName: state.teamName,
      sealId: state.sealId,
      currentStopId: state.currentStopId,
      solvedLocationIds: state.solvedLocationIds,
      cleanTileIndexes: state.cleanTileIndexes,
      collectedLetterIndexes: state.collectedLetterIndexes,
      finaleComplete: state.finaleComplete,
      lastLocation: state.lastLocation,
    });
  }

  return {
    ...emptyState,
    hydrated: false,

    hydrate: async () => {
      const identity = await identityStore.load();
      if (!identity) {
        set({ hydrated: true });
        return;
      }
      try {
        const state = await teamApi.getState(identity.teamId, identity.playerId);
        set({ playerId: identity.playerId, playerName: identity.playerName, passcode: identity.passcode });
        applyState(state);
        startStream(identity.teamId, identity.playerId, applyState);
      } catch {
        await identityStore.clear();
      }
      set({ hydrated: true });
    },

    createTeam: async (teamName, passcode, sealId, playerName) => {
      try {
        const { playerId, state } = await teamApi.createTeam(teamName, passcode, sealId, playerName);
        await identityStore.save({ teamId: state.teamId, playerId, playerName, passcode });
        set({ playerId, playerName, passcode });
        applyState(state);
        startStream(state.teamId, playerId, applyState);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Could not create team' };
      }
    },

    joinTeam: async (teamName, passcode, playerName) => {
      try {
        const { playerId, state } = await teamApi.joinTeam(teamName, passcode, playerName);
        await identityStore.save({ teamId: state.teamId, playerId, playerName, passcode });
        set({ playerId, playerName, passcode });
        applyState(state);
        startStream(state.teamId, playerId, applyState);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Could not join team' };
      }
    },

    submitAnswer: async (locationId, answer, followUpAnswer) => {
      const { teamId, playerId } = get();
      if (!teamId || !playerId) return { ok: false, error: 'Not on a team' };
      try {
        const state = await teamApi.submitAnswer(teamId, playerId, locationId, answer, followUpAnswer);
        applyState(state);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Could not submit answer' };
      }
    },

    submitFinale: async () => {
      const { teamId, playerId } = get();
      if (!teamId || !playerId) return { ok: false, error: 'Not on a team' };
      try {
        const state = await teamApi.submitFinale(teamId, playerId);
        applyState(state);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Could not complete the finale' };
      }
    },

    resetProgress: async () => {
      const { teamId, playerId } = get();
      if (!teamId || !playerId) return { ok: false, error: 'Not on a team' };
      try {
        const state = await teamApi.resetProgress(teamId, playerId);
        applyState(state);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof ApiError ? err.message : 'Could not reset progress' };
      }
    },

    reportLocation: async (lat, lng) => {
      const { teamId, playerId } = get();
      if (!teamId || !playerId) return;
      try {
        await teamApi.updateLocation(teamId, playerId, lat, lng);
      } catch {
        // Best-effort — the organizer monitor just won't see this ping; not worth surfacing to the player.
      }
    },

    reset: async () => {
      stopStream();
      await identityStore.clear();
      set({ ...emptyState, hydrated: true });
    },
  };
});
