import {
  clampScalar,
  readStickyNoteViewport,
  type StickyNoteViewport,
} from "./clampStickyNotePosition";
import {
  STICKY_CONTROLS_HEIGHT,
  STICKY_MAX_SIZE,
  STICKY_MIN_SIZE,
  STICKY_MIN_WIDTH,
} from "../model/constants";
import type { StickyNoteData } from "../model/types";

export function computeStickyNoteSize(
  note: Pick<StickyNoteData, "size" | "position">,
  pointerDelta: { x: number; y: number },
  viewport: StickyNoteViewport = readStickyNoteViewport(),
): { width: number; height: number } {
  const { size, position } = note;

  const maxWidth = Math.min(
    STICKY_MAX_SIZE,
    Math.max(0, viewport.width - position.left),
  );
  const maxHeight = Math.min(
    STICKY_MAX_SIZE,
    Math.max(0, viewport.height - STICKY_CONTROLS_HEIGHT - position.top),
  );

  return {
    width: clampScalar(
      size.width + pointerDelta.x,
      Math.min(STICKY_MIN_WIDTH, maxWidth),
      maxWidth,
    ),
    height: clampScalar(
      size.height + pointerDelta.y,
      Math.min(STICKY_MIN_SIZE, maxHeight),
      maxHeight,
    ),
  };
}
