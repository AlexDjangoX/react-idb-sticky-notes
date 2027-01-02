import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { useIsomorphicLayoutEffect } from "../hooks/useIsClient";
import type { StickyNoteData } from "../model/types";
import {
  createStickyNotesStore,
  type StickyNotesStore,
} from "../store/indexedDb";
import { createStickyNotesSession } from "./stickyNotesSession";

export type AddStickyNoteOptions = {
  content?: string;
};

export type StickyNotesApi = {
  notes: StickyNoteData[];
  focusedNoteId: string | null;
  loadNotes: () => Promise<StickyNoteData[]>;
  addNote: (options?: AddStickyNoteOptions) => Promise<string | null>;
  updateNote: (updatedNote: StickyNoteData) => Promise<boolean>;
  deleteNote: (id: string) => Promise<void>;
  toggleNoteVisibility: (id: string) => Promise<void>;
  setNoteVisibility: (id: string, visible: boolean) => Promise<void>;
  showAllNotes: () => Promise<void>;
  hideAllNotes: () => Promise<void>;
  focusNote: (
    id: string,
    options?: { revealIfHidden?: boolean },
  ) => Promise<void>;
};

export function useStickyNotesController(
  databaseName: string,
  scopeId: string,
  storeOverride?: StickyNotesStore,
  onStorageError?: (error: Error) => void,
): StickyNotesApi {
  const createSession = () =>
    createStickyNotesSession(
      databaseName,
      scopeId,
      storeOverride ?? createStickyNotesStore(databaseName),
    );

  const [storedSession, setSession] = useState(createSession);
  let session = storedSession;
  if (session.databaseName !== databaseName || session.scopeId !== scopeId) {
    session = createSession();
    setSession(session);
  }

  useIsomorphicLayoutEffect(() => {
    session.setErrorHandler(onStorageError);
  }, [session, onStorageError]);

  useEffect(() => session.open(), [session]);

  const { notes, focusedNoteId } = useSyncExternalStore(
    session.subscribe,
    session.getSnapshot,
    session.getSnapshot,
  );

  return useMemo(
    () => ({ notes, focusedNoteId, ...session.commands }),
    [notes, focusedNoteId, session],
  );
}
