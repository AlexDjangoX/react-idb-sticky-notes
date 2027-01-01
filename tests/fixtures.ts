import type { StickyNoteData } from "../src/model/types";

export const STICKY_NOTE_FIXTURE_UPDATED_AT = 1_700_000_000_000;

let stickyNoteFixtureId = 0;

export function createStickyNote(
  overrides: Partial<StickyNoteData> = {},
): StickyNoteData {
  const { id, ...rest } = overrides;
  stickyNoteFixtureId += 1;

  return {
    content: "",
    color: "bg-yellow-100 dark:bg-yellow-300",
    position: { top: 100, left: 120 },
    size: { width: 200, height: 200 },
    visible: true,
    createdAt: STICKY_NOTE_FIXTURE_UPDATED_AT,
    updatedAt: STICKY_NOTE_FIXTURE_UPDATED_AT,
    ...rest,
    id: id ?? `note-${stickyNoteFixtureId}`,
  };
}
