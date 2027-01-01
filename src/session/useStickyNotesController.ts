import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { computeNewNotePosition } from "../geometry/computeNewNotePosition";
import { normalizeStickyNote } from "../geometry/normalizeStickyNote";
import {
  STICKY_DEFAULT_SIZE,
  STICKY_DEFAULT_WIDTH,
  STICKY_NOTE_COLOR_CLASSES,
} from "../model/constants";
import type { StickyNoteData } from "../model/types";
import {
  applyOptimisticNoteUpdate,
  rollbackBatchVisibility,
  rollbackNoteOnSaveFailure,
} from "../persistence/stickyNotePersistence";
import { isBenignStickyNotesAbortError } from "../persistence/stickyNotesStorageError";
import {
  enqueueStickyNoteAfterPending,
  enqueueStickyNoteDelete,
  enqueueStickyNotePut,
} from "../persistence/stickyNotesWriteQueue";
import {
  createStickyNotesStore,
  StickyNoteNotFoundError,
  type StickyNotesStore,
} from "../store/indexedDb";

export type AddStickyNoteOptions = {
  content?: string;
};

export type StickyNotesApi = {
  notes: StickyNoteData[];
  focusedNoteId: string | null;
  loadNotes: () => Promise<void>;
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

function logOperationError(error: unknown): void {
  console.error(
    "Operation error:",
    error instanceof Error ? error.constructor.name : typeof error,
  );
}

function withUpdatedTimestamp(note: StickyNoteData): StickyNoteData {
  return normalizeStickyNote({ ...note, updatedAt: Date.now() });
}

function newNoteId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useStickyNotesController(
  databaseName: string,
  scopeId: string,
  storeOverride?: StickyNotesStore,
): StickyNotesApi {
  const store = useMemo(
    () => storeOverride ?? createStickyNotesStore(databaseName),
    [databaseName, storeOverride],
  );
  const [notes, setNotes] = useState<StickyNoteData[]>([]);
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);
  const notesLoadedRef = useRef(false);
  const loadInFlightRef = useRef<Promise<void> | null>(null);
  const notesRef = useRef(notes);
  const mountedRef = useRef(true);
  const batchVisibilityChainRef = useRef(Promise.resolve());

  useLayoutEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  useEffect(() => {
    mountedRef.current = true;
    notesLoadedRef.current = false;
    return () => {
      mountedRef.current = false;
    };
  }, [databaseName, scopeId]);

  const loadNotes = useCallback(() => {
    if (notesLoadedRef.current) return Promise.resolve();
    if (loadInFlightRef.current) return loadInFlightRef.current;

    const pending = (async () => {
      try {
        const loaded = await store.list(scopeId);
        if (!mountedRef.current) return;
        notesLoadedRef.current = true;
        notesRef.current = loaded;
        setNotes(loaded);
      } catch (error) {
        logOperationError(error);
      }
    })();

    const request = pending.finally(() => {
      if (loadInFlightRef.current === request) {
        loadInFlightRef.current = null;
      }
    });
    loadInFlightRef.current = request;
    return request;
  }, [scopeId, store]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  const addNote = async (options?: AddStickyNoteOptions) => {
    await loadNotes();
    if (!mountedRef.current) return null;

    const createdAt = Date.now();
    const newNote = normalizeStickyNote({
      id: newNoteId(),
      content: options?.content ?? "",
      color: STICKY_NOTE_COLOR_CLASSES[0],
      position: computeNewNotePosition(notesRef.current.length),
      size: { width: STICKY_DEFAULT_WIDTH, height: STICKY_DEFAULT_SIZE },
      visible: true,
      createdAt,
      updatedAt: createdAt,
    });

    try {
      await store.put(scopeId, newNote);
      if (!mountedRef.current) return null;
      notesRef.current = [
        newNote,
        ...notesRef.current.filter((note) => note.id !== newNote.id),
      ];
      setNotes(notesRef.current);
      setFocusedNoteId(newNote.id);
      return newNote.id;
    } catch (error) {
      logOperationError(error);
      return null;
    }
  };

  const persistNoteRecord = async (
    updatedNote: StickyNoteData,
    visibility: "keep-stored" | boolean,
  ): Promise<boolean> => {
    if (!mountedRef.current) return false;
    const normalized = withUpdatedTimestamp(updatedNote);
    const previousNote =
      notesRef.current.find((item) => item.id === normalized.id) ?? null;
    const visible =
      visibility === "keep-stored"
        ? (previousNote?.visible ?? normalized.visible)
        : visibility;
    const nextStored = { ...normalized, visible };
    const optimistic = applyOptimisticNoteUpdate(
      notesRef.current,
      nextStored,
    ).nextNotes;
    notesRef.current = optimistic;
    setNotes(optimistic);

    try {
      await enqueueStickyNotePut(normalized.id, () =>
        store.put(scopeId, nextStored),
      );
      return mountedRef.current;
    } catch (error) {
      if (!mountedRef.current) return false;
      if (error instanceof StickyNoteNotFoundError) {
        const without = notesRef.current.filter(
          (note) => note.id !== normalized.id,
        );
        notesRef.current = without;
        setNotes(without);
        setFocusedNoteId((current) =>
          current === normalized.id ? null : current,
        );
        return false;
      }
      if (previousNote) {
        const rolledBack = rollbackNoteOnSaveFailure(
          notesRef.current,
          nextStored,
          previousNote,
        );
        notesRef.current = rolledBack;
        setNotes(rolledBack);
      }
      logOperationError(error);
      return false;
    }
  };

  const updateNote = (updatedNote: StickyNoteData) =>
    persistNoteRecord(updatedNote, "keep-stored");

  const deleteNote = async (id: string) => {
    try {
      await enqueueStickyNoteDelete(id, () => store.delete(scopeId, id));
      if (!mountedRef.current) return;
      notesRef.current = notesRef.current.filter((note) => note.id !== id);
      setNotes((prev) => prev.filter((note) => note.id !== id));
      setFocusedNoteId((current) => (current === id ? null : current));
    } catch (error) {
      logOperationError(error);
    }
  };

  const setNoteVisibility = async (id: string, visible: boolean) => {
    const note = notesRef.current.find((item) => item.id === id);
    if (!note || note.visible === visible) return;
    await persistNoteRecord({ ...note, visible }, visible);
  };

  const toggleNoteVisibility = async (id: string) => {
    const note = notesRef.current.find((item) => item.id === id);
    if (!note) return;
    await setNoteVisibility(id, !note.visible);
  };

  const batchSetVisibility = (visible: boolean) => {
    const run = async () => {
      if (!mountedRef.current) return;
      const toChange = notesRef.current.filter(
        (note) => note.visible !== visible,
      );
      if (toChange.length === 0) return;

      const changedIds = new Set(toChange.map((note) => note.id));
      const scopedIds = [...changedIds];
      const withVisibility = (prev: StickyNoteData[]) =>
        prev.map((note) =>
          changedIds.has(note.id)
            ? withUpdatedTimestamp({ ...note, visible })
            : note,
        );

      notesRef.current = withVisibility(notesRef.current);
      setNotes(notesRef.current);

      try {
        await enqueueStickyNoteAfterPending(scopedIds, () =>
          store.setVisibility(scopeId, scopedIds, visible),
        );
      } catch (error) {
        notesRef.current = rollbackBatchVisibility(
          notesRef.current,
          changedIds,
          visible,
        );
        setNotes((prev) => rollbackBatchVisibility(prev, changedIds, visible));
        if (!isBenignStickyNotesAbortError(error)) {
          logOperationError(error);
        }
      }
    };

    const next = batchVisibilityChainRef.current.then(run, run);
    batchVisibilityChainRef.current = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  };

  const showAllNotes = () => batchSetVisibility(true);
  const hideAllNotes = () => batchSetVisibility(false);

  const focusNote = async (
    id: string,
    options: { revealIfHidden?: boolean } = {},
  ) => {
    const note = notesRef.current.find((item) => item.id === id);
    if (!note) return;

    setFocusedNoteId(id);
    if (options.revealIfHidden && !note.visible) {
      await setNoteVisibility(id, true);
    }
  };

  return {
    notes,
    focusedNoteId,
    loadNotes,
    addNote,
    updateNote,
    deleteNote,
    toggleNoteVisibility,
    setNoteVisibility,
    showAllNotes,
    hideAllNotes,
    focusNote,
  };
}
