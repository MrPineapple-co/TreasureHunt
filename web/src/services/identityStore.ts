import { get, set, del } from 'idb-keyval';

/** Who this device is, once it's created or joined a team. Progress itself always comes from the server. */
export interface Identity {
  teamId: string;
  playerId: string;
  playerName: string;
}

const STORAGE_KEY = 'burning-truth/identity';

export const identityStore = {
  async load(): Promise<Identity | null> {
    return (await get<Identity>(STORAGE_KEY)) ?? null;
  },
  async save(identity: Identity): Promise<void> {
    await set(STORAGE_KEY, identity);
  },
  async clear(): Promise<void> {
    await del(STORAGE_KEY);
  },
};
