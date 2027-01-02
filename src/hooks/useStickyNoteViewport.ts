import { useSyncExternalStore } from "react";

import { readViewport, type Viewport } from "../geometry";

const SERVER_VIEWPORT: Viewport = { width: 0, height: 0 };

let snapshot: Viewport = SERVER_VIEWPORT;

function getSnapshot(): Viewport {
  const next = readViewport();
  if (next.width !== snapshot.width || next.height !== snapshot.height) {
    snapshot = next;
  }
  return snapshot;
}

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("resize", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
  };
}

export function useStickyNoteViewport(): Viewport {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_VIEWPORT);
}
