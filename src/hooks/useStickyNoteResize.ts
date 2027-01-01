import type React from "react";
import { useCallback, useRef } from "react";
import { flushSync } from "react-dom";

import { computeStickyNoteSize } from "../geometry/computeStickyNoteSize";
import {
  tryPointerCapture,
  tryReleasePointerCapture,
} from "../interaction/pointerCapture";
import type { StickyNoteData } from "../model/types";
import { displayedNote, type PendingGeometry } from "./stickyNoteGeometry";

type Viewport = { width: number; height: number };

type UseStickyNoteResizeOptions = {
  viewport: Viewport;
  noteWithDraft: () => StickyNoteData;
  persistNoteChange: (updated: StickyNoteData) => Promise<boolean>;
  cancelPendingContentDebounce: () => void;
  setLiveResizeSize: (
    size: { width: number; height: number } | null,
  ) => void;
  setPendingGeometry: (geometry: PendingGeometry | null) => void;
};

export function useStickyNoteResize({
  viewport,
  noteWithDraft,
  persistNoteChange,
  cancelPendingContentDebounce,
  setLiveResizeSize,
  setPendingGeometry,
}: UseStickyNoteResizeOptions) {
  const resizeAbortRef = useRef<AbortController | null>(null);
  const rafId = useRef(0);

  const handleResizePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();

      const handle = e.currentTarget;
      const pointerId = e.pointerId;
      tryPointerCapture(handle, pointerId);

      const startX = e.clientX;
      const startY = e.clientY;
      const displayed = displayedNote(noteWithDraft(), viewport);
      const baseWidth = displayed.size.width;
      const baseHeight = displayed.size.height;
      let finalWidth = baseWidth;
      let finalHeight = baseHeight;

      resizeAbortRef.current?.abort();
      const controller = new AbortController();
      resizeAbortRef.current = controller;
      const { signal } = controller;

      const onMove = (evt: PointerEvent) => {
        const { width: newWidth, height: newHeight } = computeStickyNoteSize(
          {
            size: { width: baseWidth, height: baseHeight },
            position: displayed.position,
          },
          { x: evt.clientX - startX, y: evt.clientY - startY },
          viewport,
        );
        finalWidth = newWidth;
        finalHeight = newHeight;
        cancelAnimationFrame(rafId.current);
        rafId.current = requestAnimationFrame(() => {
          setLiveResizeSize({ width: newWidth, height: newHeight });
        });
      };

      const onEnd = () => {
        controller.abort();
        resizeAbortRef.current = null;
        cancelAnimationFrame(rafId.current);
        tryReleasePointerCapture(handle, pointerId);

        cancelPendingContentDebounce();
        const base = noteWithDraft();
        const updated = displayedNote(
          { ...base, size: { width: finalWidth, height: finalHeight } },
          viewport,
        );

        flushSync(() => {
          setLiveResizeSize(null);
          setPendingGeometry({
            position: updated.position,
            size: updated.size,
          });
        });

        void (async () => {
          try {
            const saved = await persistNoteChange(updated);
            if (!saved) setPendingGeometry(null);
          } catch {
            setPendingGeometry(null);
          }
        })();
      };

      handle.addEventListener("pointermove", onMove, { signal });
      handle.addEventListener("pointerup", onEnd, { signal });
      handle.addEventListener("pointercancel", onEnd, { signal });
      handle.addEventListener("lostpointercapture", onEnd, { signal });
    },
    [
      cancelPendingContentDebounce,
      noteWithDraft,
      persistNoteChange,
      setLiveResizeSize,
      setPendingGeometry,
      viewport,
    ],
  );

  const abortResize = useCallback(() => {
    resizeAbortRef.current?.abort();
    cancelAnimationFrame(rafId.current);
  }, []);

  return { abortResize, handleResizePointerDown };
}
