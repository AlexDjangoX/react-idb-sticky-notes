import {
  useCallback,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";

import type { StickyNoteData } from "../model/types";
import { rollbackBatchVisibility } from "../persistence/stickyNotePersistence";
import { isBenignStickyNotesAbortError } from "../persistence/stickyNotesStorageError";
import { enqueueStickyNoteAfterPending } from "../persistence/stickyNotesWriteQueue";
import type { StickyNotesStore } from "../store/indexedDb";
import { withUpdatedTimestamp } from "./stickyNotesControllerUtils";

type UseStickyNotesVisibilityOptions = {
  notesRef: MutableRefObject<StickyNoteData[]>;
  mountedRef: MutableRefObject<boolean>;
  store: StickyNotesStore;
  scopeId: string;
  persistNoteRecord: (
    updatedNote: StickyNoteData,
    visibility: "keep-stored" | boolean,
  ) => Promise<boolean>;
  reportError: (error: unknown) => void;
  setNotes: Dispatch<SetStateAction<StickyNoteData[]>>;
};

export function useStickyNotesVisibility({
  notesRef,
  mountedRef,
  store,
  scopeId,
  persistNoteRecord,
  reportError,
  setNotes,
}: UseStickyNotesVisibilityOptions) {
  const batchVisibilityChainRef = useRef(Promise.resolve());

  const setNoteVisibility = useCallback(
    async (id: string, visible: boolean) => {
      const note = notesRef.current.find((item) => item.id === id);
      if (!note || note.visible === visible) return;
      await persistNoteRecord({ ...note, visible }, visible);
    },
    [notesRef, persistNoteRecord],
  );

  const toggleNoteVisibility = useCallback(
    async (id: string) => {
      const note = notesRef.current.find((item) => item.id === id);
      if (!note) return;
      await setNoteVisibility(id, !note.visible);
    },
    [notesRef, setNoteVisibility],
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
    [mountedRef, notesRef, reportError, scopeId, setNotes, store],
  );

  const showAllNotes = useCallback(
    () => batchSetVisibility(true),
    [batchSetVisibility],
  );
  const hideAllNotes = useCallback(
    () => batchSetVisibility(false),
    [batchSetVisibility],
  );

  return {
    setNoteVisibility,
    toggleNoteVisibility,
    showAllNotes,
    hideAllNotes,
  };
}
