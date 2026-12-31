import { stickyNotesEqual } from '../geometry/clampStickyNotePosition';
import type { StickyNoteData } from '../model/types';

export function applyOptimisticNoteUpdate(
  prevNotes: StickyNoteData[],
  updatedNote: StickyNoteData,
): { nextNotes: StickyNoteData[]; previousNote: StickyNoteData | null } {
  const previousNote = prevNotes.find((n) => n.id === updatedNote.id) ?? null;
  const nextNotes = prevNotes.map((item) =>
    item.id === updatedNote.id ? updatedNote : item,
  );
  return { nextNotes, previousNote };
}

export function rollbackNoteOnSaveFailure(
  currentNotes: StickyNoteData[],
  updatedNote: StickyNoteData,
  previousNote: StickyNoteData,
): StickyNoteData[] {
  const noteId = updatedNote.id;
  return currentNotes.map((item) =>
    item.id === noteId && stickyNotesEqual(item, updatedNote)
      ? previousNote
      : item,
  );
}

export function rollbackBatchVisibility(
  currentNotes: StickyNoteData[],
  changedIds: ReadonlySet<string>,
  attemptedVisible: boolean,
): StickyNoteData[] {
  return currentNotes.map((note) => {
    if (!changedIds.has(note.id) || note.visible !== attemptedVisible) {
      return note;
    }
    return { ...note, visible: !attemptedVisible };
  });
}
