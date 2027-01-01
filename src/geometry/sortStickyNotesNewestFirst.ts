import type { StickyNoteData } from "../model/types";

export function sortStickyNotesNewestFirst(
  notes: StickyNoteData[],
): StickyNoteData[] {
  return [...notes].sort((left, right) => right.createdAt - left.createdAt);
}
