import { computeNewNotePosition } from "../geometry/computeNewNotePosition";
import { normalizeStickyNote } from "../geometry/normalizeStickyNote";
import { STICKY_DEFAULT_SIZE, STICKY_DEFAULT_WIDTH } from "../model/constants";
import type { StickyNoteData } from "../model/types";

export function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

export function logOperationError(
  error: unknown,
  onStorageError?: (error: Error) => void,
): void {
  const err = toError(error);
  onStorageError?.(err);
  console.error("react-idb-sticky-notes:", err);
}

export function withUpdatedTimestamp(note: StickyNoteData): StickyNoteData {
  return normalizeStickyNote({ ...note, updatedAt: Date.now() });
}

export function newNoteId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createStickyNoteRecord(
  content: string,
  existingCount: number,
): StickyNoteData {
  const createdAt = Date.now();
  return normalizeStickyNote({
    id: newNoteId(),
    content,
    color: "yellow",
    position: computeNewNotePosition(existingCount),
    size: { width: STICKY_DEFAULT_WIDTH, height: STICKY_DEFAULT_SIZE },
    visible: true,
    createdAt,
    updatedAt: createdAt,
  });
}
