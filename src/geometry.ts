import {
  STICKY_CONTROLS_HEIGHT,
  STICKY_DEFAULT_SIZE,
  STICKY_DEFAULT_WIDTH,
  STICKY_HEADER_HEIGHT,
  STICKY_MAX_SIZE,
  STICKY_MIN_SIZE,
  STICKY_MIN_WIDTH,
} from "./model/constants";
import type { StickyNoteData } from "./model/types";

export type Viewport = { width: number; height: number };
type Geometry = Pick<StickyNoteData, "position" | "size">;
type Offset = { x: number; y: number };

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

export function readViewport(): Viewport {
  if (typeof window === "undefined") {
    return { width: 0, height: 0 };
  }
  return {
    width: document.documentElement.clientWidth || window.innerWidth,
    height: document.documentElement.clientHeight || window.innerHeight,
  };
}

function clampLength(value: number, min: number, max: number): number {
  return max === 0 ? Math.max(0, value) : clamp(value, Math.min(min, max), max);
}

/** Keeps a note's size within limits and its position inside the viewport. */
export function clampStickyNoteToViewport<T extends Geometry>(
  note: T,
  viewport: Viewport = readViewport(),
): T {
  const viewWidth = Math.max(0, viewport.width);
  const viewHeight = Math.max(0, viewport.height);

  const width = clampLength(
    note.size.width,
    STICKY_MIN_WIDTH,
    Math.min(STICKY_MAX_SIZE, viewWidth),
  );
  const height = clampLength(
    note.size.height,
    STICKY_MIN_SIZE,
    Math.max(
      0,
      Math.min(
        STICKY_MAX_SIZE,
        viewHeight - STICKY_CONTROLS_HEIGHT - STICKY_HEADER_HEIGHT,
      ),
    ),
  );

  return {
    ...note,
    size: { width, height },
    position: {
      left: clamp(note.position.left, 0, viewWidth - width),
      top: clamp(
        note.position.top,
        STICKY_HEADER_HEIGHT,
        viewHeight - STICKY_CONTROLS_HEIGHT - height,
      ),
    },
  };
}

/** The geometry to render. Leaves it untouched until the viewport is known. */
export function fitToViewport<T extends Geometry>(
  note: T,
  viewport: Viewport,
): T {
  if (viewport.width <= 0 || viewport.height <= 0) return note;
  return clampStickyNoteToViewport(note, viewport);
}

export function moveNote<T extends Geometry>(
  note: T,
  offset: Offset,
  viewport: Viewport,
): T {
  const { position } = fitToViewport(note, viewport);
  return fitToViewport(
    {
      ...note,
      position: {
        left: position.left + offset.x,
        top: position.top + offset.y,
      },
    },
    viewport,
  );
}

export function resizeNote<T extends Geometry>(
  note: T,
  offset: Offset,
  viewport: Viewport,
): T {
  const { position, size } = fitToViewport(note, viewport);
  const maxWidth = Math.min(
    STICKY_MAX_SIZE,
    Math.max(0, viewport.width - position.left),
  );
  const maxHeight = Math.min(
    STICKY_MAX_SIZE,
    Math.max(0, viewport.height - STICKY_CONTROLS_HEIGHT - position.top),
  );

  return fitToViewport(
    {
      ...note,
      size: {
        width: clamp(
          size.width + offset.x,
          Math.min(STICKY_MIN_WIDTH, maxWidth),
          maxWidth,
        ),
        height: clamp(
          size.height + offset.y,
          Math.min(STICKY_MIN_SIZE, maxHeight),
          maxHeight,
        ),
      },
    },
    viewport,
  );
}

export function sameGeometry(a: Geometry, b: Geometry): boolean {
  return (
    a.position.left === b.position.left &&
    a.position.top === b.position.top &&
    a.size.width === b.size.width &&
    a.size.height === b.size.height
  );
}

/** Places new notes near the center, staggered so they don't fully overlap. */
export function computeNewNotePosition(
  noteIndex: number,
): StickyNoteData["position"] {
  const stagger = (noteIndex % 8) * 28;
  return clampStickyNoteToViewport({
    size: { width: STICKY_DEFAULT_WIDTH, height: STICKY_DEFAULT_SIZE },
    position: {
      top: Math.max(
        STICKY_HEADER_HEIGHT,
        window.innerHeight / 2 - STICKY_DEFAULT_SIZE / 2 + stagger,
      ),
      left: Math.max(
        0,
        window.innerWidth / 2 - STICKY_DEFAULT_WIDTH / 2 + stagger,
      ),
    },
  }).position;
}
