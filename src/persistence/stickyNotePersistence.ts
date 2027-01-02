import { sameGeometry } from "../geometry";
import type { StickyNoteData } from "../model/types";

function stickyNotesEqual(a: StickyNoteData, b: StickyNoteData): boolean {
  return (
    a.id === b.id &&
    a.content === b.content &&
    a.color === b.color &&
    a.visible === b.visible &&
    sameGeometry(a, b)
  );
}

export function rollbackNoteOnSaveFailure(
  currentNotes: StickyNoteData[],
  updatedNote: StickyNoteData,
  previousNote: StickyNoteData,
): StickyNoteData[] {
  return currentNotes.map((item) =>
    item.id === updatedNote.id && stickyNotesEqual(item, updatedNote)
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
