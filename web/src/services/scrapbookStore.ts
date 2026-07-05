import { get, set } from 'idb-keyval';

export interface ScrapbookEntry {
  locationId: string;
  photo: Blob;
  capturedAt: string;
}

/** Photos are personal, not shared with the team — kept in this device's IndexedDB, keyed by player. */
function storageKey(playerId: string): string {
  return `burning-truth/scrapbook/${playerId}`;
}

export const scrapbookStore = {
  async list(playerId: string): Promise<ScrapbookEntry[]> {
    return (await get<ScrapbookEntry[]>(storageKey(playerId))) ?? [];
  },

  async add(playerId: string, locationId: string, photo: Blob): Promise<void> {
    const existing = await scrapbookStore.list(playerId);
    const withoutLocation = existing.filter((e) => e.locationId !== locationId);
    await set(storageKey(playerId), [...withoutLocation, { locationId, photo, capturedAt: new Date().toISOString() }]);
  },
};
