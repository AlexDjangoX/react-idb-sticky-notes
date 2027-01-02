import type { StickyNoteData } from "../model/types";
import { rollbackBatchVisibility } from "../persistence/stickyNotePersistence";
import { isBenignStickyNotesAbortError } from "../persistence/stickyNotesStorageError";
import { enqueueStickyNoteAfterPending } from "../persistence/stickyNotesWriteQueue";
import { withUpdatedTimestamp } from "./stickyNotesControllerUtils";
import type { StickyNotesSessionState } from "./stickyNotesSession";

export function createStickyNotesVisibility(
  {
    store,
    scopeId,
    isActive,
    getNotes,
    setNotes,
    reportError,
  }: StickyNotesSessionState,
  persistNoteRecord: (
    updatedNote: StickyNoteData,
    visibility: boolean,
  ) => Promise<boolean>,
) {
  let batchVisibilityChain = Promise.resolve();

  const setNoteVisibility = async (id: string, visible: boolean) => {
    const note = getNotes().find((item) => item.id === id);
    if (!note || note.visible === visible) return;
    await persistNoteRecord({ ...note, visible }, visible);
  };

  const toggleNoteVisibility = async (id: string) => {
    const note = getNotes().find((item) => item.id === id);
    if (!note) return;
    await setNoteVisibility(id, !note.visible);
  };

  const batchSetVisibility = (visible: boolean) => {
    const run = async () => {
      if (!isActive()) return;
      const toChange = getNotes().filter((note) => note.visible !== visible);
      if (toChange.length === 0) return;

      const changedIds = new Set(toChange.map((note) => note.id));
      const scopedIds = [...changedIds];
      const withVisibility = (prev: StickyNoteData[]) =>
        prev.map((note) =>
          changedIds.has(note.id)
            ? withUpdatedTimestamp({ ...note, visible })
            : note,
        );

      setNotes(withVisibility(getNotes()));

      try {
        await enqueueStickyNoteAfterPending(scopedIds, () =>
          store.setVisibility(scopeId, scopedIds, visible),
        );
      } catch (error) {
        setNotes(rollbackBatchVisibility(getNotes(), changedIds, visible));
        if (!isBenignStickyNotesAbortError(error)) {
          reportError(error);
        }
      }
    };

    const next = batchVisibilityChain.then(run, run);
    batchVisibilityChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  };

  return {
    setNoteVisibility,
    toggleNoteVisibility,
    showAllNotes: () => batchSetVisibility(true),
    hideAllNotes: () => batchSetVisibility(false),
  };
}
