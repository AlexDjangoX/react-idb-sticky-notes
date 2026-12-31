import { useSyncExternalStore } from 'react';

import {
  readStickyNoteViewport,
  type StickyNoteViewport,
} from '../geometry/clampStickyNotePosition';

const SERVER_VIEWPORT: StickyNoteViewport = { width: 0, height: 0 };

let snapshot: StickyNoteViewport = SERVER_VIEWPORT;

function readAndCacheViewport(): StickyNoteViewport {
  const next = readStickyNoteViewport();
  if (next.width === snapshot.width && next.height === snapshot.height) {
    return snapshot;
  }
  snapshot = { width: next.width, height: next.height };
  return snapshot;
}

function subscribeStickyNoteViewport(onStoreChange: () => void): () => void {
  window.addEventListener('resize', onStoreChange);
  return () => {
    window.removeEventListener('resize', onStoreChange);
  };
}

export function useStickyNoteViewport(): StickyNoteViewport {
  return useSyncExternalStore(
    subscribeStickyNoteViewport,
    readAndCacheViewport,
    () => SERVER_VIEWPORT,
  );
}

export function isStickyNoteViewportReady(
  viewport: StickyNoteViewport,
): boolean {
  return viewport.width > 0 && viewport.height > 0;
}
