import { get, set } from 'idb-keyval';

/**
 * Everything the app needs to remember about a team's run. Kept flat and
 * JSON-serializable so it can move from IndexedDB to a server response with
 * no shape changes.
 */
export interface ProgressState {
  teamId: string | null;
  teamName: string | null;
  sealId: string | null;
  solvedLocationIds: string[];
  cleanTileIndexes: number[];
  collectedLetters: string[];
  finaleComplete: boolean;
}

export const emptyProgress: ProgressState = {
  teamId: null,
  teamName: null,
  sealId: null,
  solvedLocationIds: [],
  cleanTileIndexes: [],
  collectedLetters: [],
  finaleComplete: false,
};

/**
 * Storage seam: local now (IndexedDB via idb-keyval), server-backed later.
 * Swap the implementation behind this interface for a fetch()-based one when
 * the backend exists — nothing outside services/ needs to change.
 */
export interface ProgressService {
  load(): Promise<ProgressState>;
  save(state: ProgressState): Promise<void>;
  clear(): Promise<void>;
}

const STORAGE_KEY = 'burning-truth/progress';

export const localProgressService: ProgressService = {
  async load() {
    const stored = await get<ProgressState>(STORAGE_KEY);
    return stored ?? emptyProgress;
  },
  async save(state) {
    await set(STORAGE_KEY, state);
  },
  async clear() {
    await set(STORAGE_KEY, emptyProgress);
  },
};

// TODO: server-backed ProgressService for post-beta multi-device sync.
export const progressService: ProgressService = localProgressService;
