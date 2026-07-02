import { create } from 'zustand';
import { progressService, emptyProgress, type ProgressState } from '@/services/progressService';
import { getLocation } from '@/lib/routeHelpers';

interface ProgressStore extends ProgressState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setTeam: (teamId: string, teamName: string, sealId: string) => Promise<void>;
  /** Marks a location solved: cleans its tile, awards its letter (if any), persists. */
  solveLocation: (locationId: string) => Promise<void>;
  completeFinale: () => Promise<void>;
  reset: () => Promise<void>;
}

/** Strips zustand's action methods off the store, leaving only the plain, IndexedDB-cloneable slice. */
function toProgressState(state: ProgressStore): ProgressState {
  return {
    teamId: state.teamId,
    teamName: state.teamName,
    sealId: state.sealId,
    solvedLocationIds: state.solvedLocationIds,
    cleanTileIndexes: state.cleanTileIndexes,
    collectedLetters: state.collectedLetters,
    finaleComplete: state.finaleComplete,
  };
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  ...emptyProgress,
  hydrated: false,

  hydrate: async () => {
    const stored = await progressService.load();
    set({ ...stored, hydrated: true });
  },

  setTeam: async (teamId, teamName, sealId) => {
    set({ teamId, teamName, sealId });
    await progressService.save(toProgressState(get()));
  },

  solveLocation: async (locationId) => {
    const state = get();
    if (state.solvedLocationIds.includes(locationId)) return;

    const location = getLocation(locationId);
    const cleanTileIndexes =
      location && location.tileIndex >= 0 && !state.cleanTileIndexes.includes(location.tileIndex)
        ? [...state.cleanTileIndexes, location.tileIndex]
        : state.cleanTileIndexes;
    const collectedLetters =
      location?.letter && !state.collectedLetters.includes(location.letter)
        ? [...state.collectedLetters, location.letter]
        : state.collectedLetters;

    set({ solvedLocationIds: [...state.solvedLocationIds, locationId], cleanTileIndexes, collectedLetters });
    await progressService.save(toProgressState(get()));
  },

  completeFinale: async () => {
    set({ finaleComplete: true });
    await progressService.save(toProgressState(get()));
  },

  reset: async () => {
    await progressService.clear();
    set({ ...emptyProgress, hydrated: true });
  },
}));
