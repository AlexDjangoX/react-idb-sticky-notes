import {
  STICKY_DEFAULT_SIZE,
  STICKY_DEFAULT_WIDTH,
  STICKY_NOTE_COLOR_CLASSES,
} from "../model/constants";
import type { StickyNoteData } from "../model/types";

const DEFAULT_COLOR = STICKY_NOTE_COLOR_CLASSES[0];
const DEFAULT_TOP = 100;
const DEFAULT_LEFT = 120;

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function normalizeStickyNote(
  raw: Partial<StickyNoteData> & Pick<StickyNoteData, "id">,
): StickyNoteData {
  const position = raw.position;
  const size = raw.size;

  return {
    id: raw.id,
    content: raw.content ?? "",
    color: raw.color ?? DEFAULT_COLOR,
    position: {
      top: finiteNumber(position?.top, DEFAULT_TOP),
      left: finiteNumber(position?.left, DEFAULT_LEFT),
    },
    size: {
      width: finiteNumber(size?.width, STICKY_DEFAULT_WIDTH),
      height: finiteNumber(size?.height, STICKY_DEFAULT_SIZE),
    },
    visible: raw.visible ?? true,
    createdAt: finiteNumber(raw.createdAt, Date.now()),
    updatedAt: finiteNumber(raw.updatedAt, Date.now()),
  };
}
