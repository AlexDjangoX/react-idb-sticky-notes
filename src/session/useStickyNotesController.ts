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

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function logOperationError(
  error: unknown,
  onStorageError?: (error: Error) => void,
): void {
  const err = toError(error);
  onStorageError?.(err);
  console.error("react-idb-sticky-notes:", err);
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
  onStorageError?: (error: Error) => void,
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
  const onStorageErrorRef = useRef(onStorageError);
  onStorageErrorRef.current = onStorageError;

  const reportError = useCallback((error: unknown) => {
    logOperationError(error, onStorageErrorRef.current);
  }, []);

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
        reportError(error);
      }
    })();

    const request = pending.finally(() => {
      if (loadInFlightRef.current === request) {
        loadInFlightRef.current = null;
      }
    });
    loadInFlightRef.current = request;
    return request;
  }, [reportError, scopeId, store]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  const addNote = useCallback(
    async (options?: AddStickyNoteOptions) => {
      await loadNotes();
      if (!mountedRef.current) return null;

      const createdAt = Date.now();
      const newNote = normalizeStickyNote({
        id: newNoteId(),
        content: options?.content ?? "",
        color: "yellow",
        position: computeNewNotePosition(notesRef.current.length),
        size: { width: STICKY_DEFAULT_WIDTH, height: STICKY_DEFAULT_SIZE },
        visible: true,
        createdAt,
        updatedAt: createdAt,
      });

      try {
        await enqueueStickyNotePut(newNote.id, () =>
          store.put(scopeId, newNote),
        );
        if (!mountedRef.current) return null;
        notesRef.current = [
          newNote,
          ...notesRef.current.filter((note) => note.id !== newNote.id),
        ];
        setNotes(notesRef.current);
        setFocusedNoteId(newNote.id);
        return newNote.id;
      } catch (error) {
        reportError(error);
        return null;
      }
    },
    [loadNotes, reportError, scopeId, store],
  );

  const persistNoteRecord = useCallback(
    async (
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
        if (previousNote) {
          const rolledBack = rollbackNoteOnSaveFailure(
            notesRef.current,
            nextStored,
            previousNote,
          );
          notesRef.current = rolledBack;
          setNotes(rolledBack);
        }
        reportError(error);
        return false;
      }
    },
    [reportError, scopeId, store],
  );

  const updateNote = useCallback(
    (updatedNote: StickyNoteData) =>
      persistNoteRecord(updatedNote, "keep-stored"),
    [persistNoteRecord],
  );

  const deleteNote = useCallback(
    async (id: string) => {
      try {
        await enqueueStickyNoteDelete(id, () => store.delete(scopeId, id));
        if (!mountedRef.current) return;
        notesRef.current = notesRef.current.filter((note) => note.id !== id);
        setNotes((prev) => prev.filter((note) => note.id !== id));
        setFocusedNoteId((current) => (current === id ? null : current));
      } catch (error) {
        reportError(error);
      }
    },
    [reportError, scopeId, store],
  );

  const setNoteVisibility = useCallback(
    async (id: string, visible: boolean) => {
      const note = notesRef.current.find((item) => item.id === id);
      if (!note || note.visible === visible) return;
      await persistNoteRecord({ ...note, visible }, visible);
    },
    [persistNoteRecord],
  );

  const toggleNoteVisibility = useCallback(
    async (id: string) => {
      const note = notesRef.current.find((item) => item.id === id);
      if (!note) return;
      await setNoteVisibility(id, !note.visible);
    },
    [setNoteVisibility],
  );

  const batchSetVisibility = useCallback(
    (visible: boolean) => {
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
          setNotes((prev) =>
            rollbackBatchVisibility(prev, changedIds, visible),
          );
          if (!isBenignStickyNotesAbortError(error)) {
            reportError(error);
          }
        }
      };

      const next = batchVisibilityChainRef.current.then(run, run);
      batchVisibilityChainRef.current = next.then(
        () => undefined,
        () => undefined,
      );
      return next;
    },
    [reportError, scopeId, store],
  );

  const showAllNotes = useCallback(
    () => batchSetVisibility(true),
    [batchSetVisibility],
  );
  const hideAllNotes = useCallback(
    () => batchSetVisibility(false),
    [batchSetVisibility],
  );

  const focusNote = useCallback(
    async (id: string, options: { revealIfHidden?: boolean } = {}) => {
      const note = notesRef.current.find((item) => item.id === id);
      if (!note) return;

      setFocusedNoteId(id);
      if (options.revealIfHidden && !note.visible) {
        await setNoteVisibility(id, true);
      }
    },
    [setNoteVisibility],
  );

  return useMemo(
    () => ({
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
    }),
    [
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
    ],
  );
}
