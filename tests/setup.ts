import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";

class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = ResizeObserverStub;
}

import { resetStickyNotesDbCacheForTests } from "../src/store/indexedDb";
import { resetStickyNotesWriteQueueForTests } from "../src/persistence/stickyNotesWriteQueue";
import {
  STICKY_NOTES_DARK_CLASS,
  STICKY_NOTES_THEME_STORAGE_KEY,
} from "../src/theme/colorScheme";

export function deleteIndexedDb(name: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("deleteDatabase failed"));
    request.onblocked = () => resolve();
  });
}

beforeEach(async () => {
  resetStickyNotesWriteQueueForTests();
  await resetStickyNotesDbCacheForTests();
});

afterEach(() => {
  document.documentElement.classList.remove(STICKY_NOTES_DARK_CLASS);
  document.documentElement.style.colorScheme = "";
  window.localStorage.removeItem(STICKY_NOTES_THEME_STORAGE_KEY);
});
