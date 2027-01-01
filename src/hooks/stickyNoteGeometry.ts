import { clampStickyNoteToViewport } from "../geometry/clampStickyNotePosition";
import type { StickyNoteData } from "../model/types";
import { isStickyNoteViewportReady } from "./useStickyNoteViewport";

export type PendingGeometry = {
  position: StickyNoteData["position"];
  size: StickyNoteData["size"];
};

export function displayedNote(
  note: StickyNoteData,
  viewport: { width: number; height: number },
): StickyNoteData {
  if (!isStickyNoteViewportReady(viewport)) return note;
  return clampStickyNoteToViewport(note, viewport);
}

export function noteAfterDragTransform(
  note: StickyNoteData,
  transform: { x: number; y: number },
  viewport: { width: number; height: number },
): StickyNoteData {
  const fromDisplay = displayedNote(note, viewport);
  return displayedNote(
    {
      ...note,
      position: {
        left: fromDisplay.position.left + transform.x,
        top: fromDisplay.position.top + transform.y,
      },
    },
    viewport,
  );
}

export function geometryMatches(
  note: StickyNoteData,
  geometry: PendingGeometry,
): boolean {
  return (
    note.position.left === geometry.position.left &&
    note.position.top === geometry.position.top &&
    note.size.width === geometry.size.width &&
    note.size.height === geometry.size.height
  );
}
