import { expect as vitestExpect } from "vitest";
import * as matchers from "@testing-library/jest-dom/matchers";
import "fake-indexeddb/auto";

vitestExpect.extend(matchers);
Object.assign(globalThis, { expect: vitestExpect });

class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = ResizeObserverStub;
}

if (typeof Document !== "undefined" && !Document.prototype.getAnimations) {
  Document.prototype.getAnimations = () => [];
}
if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}

import { resetStickyNotesDbCacheForTests } from "../src/store/indexedDb";
import { resetStickyNotesWriteQueueForTests } from "../src/persistence/stickyNotesWriteQueue";
import { STICKY_NOTES_DARK_CLASS } from "../src/theme/colorScheme";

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
  document.documentElement.classList.remove("dark", STICKY_NOTES_DARK_CLASS);
  document.documentElement.style.colorScheme = "";
  window.localStorage.clear();
});
