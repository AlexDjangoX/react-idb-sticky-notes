import { STICKY_DEFAULT_SIZE, STICKY_DEFAULT_WIDTH } from "./constants";
import { stickyNoteColorToken } from "./noteColor";
import type { StickyNoteData } from "./types";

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
    color: stickyNoteColorToken(raw.color ?? "yellow"),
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

export function sortStickyNotesNewestFirst(
  notes: StickyNoteData[],
): StickyNoteData[] {
  return [...notes].sort((left, right) => right.createdAt - left.createdAt);
}
