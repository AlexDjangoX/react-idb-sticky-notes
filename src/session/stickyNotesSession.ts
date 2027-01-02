import type { StickyNoteData } from "../model/types";
import { rollbackNoteOnSaveFailure } from "../persistence/stickyNotePersistence";
import {
  enqueueStickyNoteDelete,
  enqueueStickyNotePut,
  waitForPendingStickyNoteWrites,
} from "../persistence/stickyNotesWriteQueue";
import type { StickyNotesStore } from "../store/indexedDb";
import {
  createStickyNoteRecord,
  logOperationError,
  withUpdatedTimestamp,
} from "./stickyNotesControllerUtils";
import { createStickyNotesVisibility } from "./stickyNotesVisibility";
import type {
  AddStickyNoteOptions,
  StickyNotesApi,
} from "./useStickyNotesController";

export type StickyNotesSnapshot = Pick<
  StickyNotesApi,
  "notes" | "focusedNoteId"
>;

export type StickyNotesCommands = Omit<
  StickyNotesApi,
  keyof StickyNotesSnapshot
>;

export type StickyNotesSessionState = {
  store: StickyNotesStore;
  scopeId: string;
  isActive: () => boolean;
  getNotes: () => StickyNoteData[];
  setNotes: (notes: StickyNoteData[]) => void;
  reportError: (error: unknown) => void;
};

export type StickyNotesSession = {
  databaseName: string;
  scopeId: string;
  commands: StickyNotesCommands;
  getSnapshot: () => StickyNotesSnapshot;
  subscribe: (listener: () => void) => () => void;
  setErrorHandler: (handler?: (error: Error) => void) => void;
  /** Opens the session and loads its notes. Returns a function that closes it. */
  open: () => () => void;
};

/**
 * Owns the notes of one database and scope. Commands only ever touch their
 * own session, so work that finishes late cannot affect another scope.
 */
export function createStickyNotesSession(
  databaseName: string,
  scopeId: string,
  store: StickyNotesStore,
): StickyNotesSession {
  let snapshot: StickyNotesSnapshot = { notes: [], focusedNoteId: null };
  const listeners = new Set<() => void>();
  // Active from the start, because child effects can run before `open`.
  let active = true;
  let loaded = false;
  let loading: Promise<StickyNoteData[]> | null = null;
  let onError: ((error: Error) => void) | undefined;

  const reportError = (error: unknown) => logOperationError(error, onError);

  const update = (next: Partial<StickyNotesSnapshot>) => {
    snapshot = { ...snapshot, ...next };
    listeners.forEach((listener) => listener());
  };
  const isActive = () => active;
  const getNotes = () => snapshot.notes;
  const setNotes = (notes: StickyNoteData[]) => update({ notes });
  const setFocusedNoteId = (focusedNoteId: string | null) => {
    if (focusedNoteId !== snapshot.focusedNoteId) update({ focusedNoteId });
  };

  const loadNotes = () => {
    if (loaded) return Promise.resolve(getNotes());
    if (loading) return loading;

    const pending = (async () => {
      try {
        await waitForPendingStickyNoteWrites();
        const stored = await store.list(scopeId);
        if (!active) return stored;
        loaded = true;
        setNotes(stored);
        return stored;
      } catch (error) {
        reportError(error);
        return getNotes();
      }
    })();

    const request = pending.finally(() => {
      if (loading === request) {
        loading = null;
      }
    });
    loading = request;
    return request;
  };

  const addNote = async (options?: AddStickyNoteOptions) => {
    await loadNotes();
    if (!active) return null;

    const newNote = createStickyNoteRecord(
      options?.content ?? "",
      getNotes().length,
    );

    try {
      await enqueueStickyNotePut(newNote.id, () => store.put(scopeId, newNote));
      if (!active) return null;
      update({
        notes: [
          newNote,
          ...getNotes().filter((note) => note.id !== newNote.id),
        ],
        focusedNoteId: newNote.id,
      });
      return newNote.id;
    } catch (error) {
      reportError(error);
      return null;
    }
  };

  const persistNoteRecord = async (
    updatedNote: StickyNoteData,
    visibility: "keep-stored" | boolean,
  ): Promise<boolean> => {
    if (!active) return false;
    const normalized = withUpdatedTimestamp(updatedNote);
    const previousNote =
      getNotes().find((item) => item.id === normalized.id) ?? null;
    const visible =
      visibility === "keep-stored"
        ? (previousNote?.visible ?? normalized.visible)
        : visibility;
    const nextStored = { ...normalized, visible };
    setNotes(
      getNotes().map((item) => (item.id === nextStored.id ? nextStored : item)),
    );

    try {
      await enqueueStickyNotePut(normalized.id, () =>
        store.put(scopeId, nextStored),
      );
      return active;
    } catch (error) {
      if (active && previousNote) {
        setNotes(
          rollbackNoteOnSaveFailure(getNotes(), nextStored, previousNote),
        );
      }
      // Reported even after closing, since unmounting flushes unsaved text.
      reportError(error);
      return false;
    }
  };

  const updateNote = (updatedNote: StickyNoteData) =>
    persistNoteRecord(updatedNote, "keep-stored");

  const deleteNote = async (id: string) => {
    try {
      await enqueueStickyNoteDelete(id, () => store.delete(scopeId, id));
      if (!active) return;
      setNotes(getNotes().filter((note) => note.id !== id));
      if (snapshot.focusedNoteId === id) setFocusedNoteId(null);
    } catch (error) {
      reportError(error);
    }
  };

  const visibility = createStickyNotesVisibility(
    { store, scopeId, isActive, getNotes, setNotes, reportError },
    persistNoteRecord,
  );

  const focusNote = async (
    id: string,
    options: { revealIfHidden?: boolean } = {},
  ) => {
    const note = getNotes().find((item) => item.id === id);
    if (!note) return;

    setFocusedNoteId(id);
    if (options.revealIfHidden && !note.visible) {
      await visibility.setNoteVisibility(id, true);
    }
  };

  return {
    databaseName,
    scopeId,
    commands: {
      loadNotes,
      addNote,
      updateNote,
      deleteNote,
      ...visibility,
      focusNote,
    },
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setErrorHandler: (handler) => {
      onError = handler;
    },
    open: () => {
      active = true;
      loaded = false;
      void loadNotes();
      return () => {
        active = false;
      };
    },
  };
}
