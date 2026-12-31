import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';

import { resetStickyNotesDbCacheForTests } from '../src/store/indexedDb';
import { resetStickyNotesWriteQueueForTests } from '../src/persistence/stickyNotesWriteQueue';

export function deleteIndexedDb(name: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('deleteDatabase failed'));
    request.onblocked = () => resolve();
  });
}

beforeEach(async () => {
  resetStickyNotesWriteQueueForTests();
  await resetStickyNotesDbCacheForTests();
});
