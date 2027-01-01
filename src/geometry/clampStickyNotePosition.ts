import {
  STICKY_CONTROLS_HEIGHT,
  STICKY_HEADER_HEIGHT,
  STICKY_MAX_SIZE,
  STICKY_MIN_SIZE,
  STICKY_MIN_WIDTH,
} from "../model/constants";
import type { StickyNoteData } from "../model/types";

export type StickyNoteViewport = {
  width: number;
  height: number;
};

export function clampScalar(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(value, max));
}

export function readStickyNoteViewport(): StickyNoteViewport {
  if (typeof window === "undefined") {
    return { width: 0, height: 0 };
  }

  const clientWidth = document.documentElement?.clientWidth ?? 0;
  const clientHeight = document.documentElement?.clientHeight ?? 0;

  return {
    width: clientWidth > 0 ? clientWidth : window.innerWidth,
    height: clientHeight > 0 ? clientHeight : window.innerHeight,
  };
}

function normalizeStickyNoteViewport(
  viewport: StickyNoteViewport,
): StickyNoteViewport {
  return {
    width: Math.max(0, viewport.width),
    height: Math.max(0, viewport.height),
  };
}

function clampStickyNoteSize(
  size: StickyNoteData["size"],
  viewport: StickyNoteViewport,
): StickyNoteData["size"] {
  const normalizedViewport = normalizeStickyNoteViewport(viewport);
  const availableHeight = Math.max(
    0,
    normalizedViewport.height - STICKY_CONTROLS_HEIGHT - STICKY_HEADER_HEIGHT,
  );
  const maxWidth = Math.max(
    0,
    Math.min(STICKY_MAX_SIZE, normalizedViewport.width),
  );
  const maxHeight = Math.max(0, Math.min(STICKY_MAX_SIZE, availableHeight));

  const width =
    maxWidth === 0
      ? Math.max(0, size.width)
      : clampScalar(size.width, Math.min(STICKY_MIN_WIDTH, maxWidth), maxWidth);
  const height =
    maxHeight === 0
      ? Math.max(0, size.height)
      : clampScalar(
          size.height,
          Math.min(STICKY_MIN_SIZE, maxHeight),
          maxHeight,
        );

  return { width, height };
}

export function clampStickyNoteToViewport(
  note: StickyNoteData,
  viewport: StickyNoteViewport = readStickyNoteViewport(),
): StickyNoteData {
  const normalizedViewport = normalizeStickyNoteViewport(viewport);
  const size = clampStickyNoteSize(note.size, normalizedViewport);
  const maxLeft = Math.max(0, normalizedViewport.width - size.width);
  const maxTop = Math.max(
    0,
    normalizedViewport.height - STICKY_CONTROLS_HEIGHT - size.height,
  );

  return {
    ...note,
    size,
    position: {
      left: clampScalar(note.position.left, 0, maxLeft),
      top: clampScalar(note.position.top, STICKY_HEADER_HEIGHT, maxTop),
    },
  };
}

export function stickyNotesEqual(
  a: StickyNoteData,
  b: StickyNoteData,
): boolean {
  return (
    a.id === b.id &&
    a.content === b.content &&
    a.color === b.color &&
    a.position.left === b.position.left &&
    a.position.top === b.position.top &&
    a.size.width === b.size.width &&
    a.size.height === b.size.height &&
    a.visible === b.visible
  );
}
