import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { StickyNoteData } from "../model/types";
import {
  applyOptimisticNoteUpdate,
  rollbackNoteOnSaveFailure,
} from "../persistence/stickyNotePersistence";
import {
  enqueueStickyNoteDelete,
  enqueueStickyNotePut,
} from "../persistence/stickyNotesWriteQueue";
import {
  createStickyNotesStore,
  type StickyNotesStore,
} from "../store/indexedDb";
import {
  createStickyNoteRecord,
  logOperationError,
  withUpdatedTimestamp,
} from "./stickyNotesControllerUtils";
import { useStickyNotesVisibility } from "./useStickyNotesVisibility";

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
  const store = useMemo(
    () => storeOverride ?? createStickyNotesStore(databaseName),
    [databaseName, storeOverride],
  );
  const [notes, setNotes] = useState<StickyNoteData[]>([]);
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);
  const notesLoadedRef = useRef(false);
  const loadInFlightRef = useRef<Promise<StickyNoteData[]> | null>(null);
  const notesRef = useRef(notes);
  const mountedRef = useRef(true);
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
    if (notesLoadedRef.current) return Promise.resolve(notesRef.current);
    if (loadInFlightRef.current) return loadInFlightRef.current;

    const pending = (async () => {
      try {
        const loaded = await store.list(scopeId);
        if (!mountedRef.current) return loaded;
        notesLoadedRef.current = true;
        notesRef.current = loaded;
        setNotes(loaded);
        return loaded;
      } catch (error) {
        reportError(error);
        return notesRef.current;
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

      const newNote = createStickyNoteRecord(
        options?.content ?? "",
        notesRef.current.length,
      );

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

  const {
    setNoteVisibility,
    toggleNoteVisibility,
    showAllNotes,
    hideAllNotes,
  } = useStickyNotesVisibility({
    notesRef,
    mountedRef,
    store,
    scopeId,
    persistNoteRecord,
    reportError,
    setNotes,
  });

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
