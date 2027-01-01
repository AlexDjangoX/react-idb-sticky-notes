import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  tryPointerCapture,
  tryReleasePointerCapture,
} from "../interaction/pointerCapture";

type Position = { top: number; left: number };

const NUDGE = 4;
const NUDGE_SHIFT = 20;
const ARROW_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

function clampPos(
  rawTop: number,
  rawLeft: number,
  w: number,
  h: number,
  headerHeight: number,
): Position {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  return {
    top: Math.max(
      headerHeight,
      Math.min(rawTop, Math.max(headerHeight, vh - h)),
    ),
    left: Math.max(0, Math.min(rawLeft, Math.max(0, vw - w))),
  };
}

function readStoredPosition(key: string): Position | null {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as { top?: unknown; left?: unknown };
    if (
      typeof parsed.top === "number" &&
      typeof parsed.left === "number" &&
      Number.isFinite(parsed.top) &&
      Number.isFinite(parsed.left)
    ) {
      return { top: parsed.top, left: parsed.left };
    }
  } catch {
    // ignore
  }
  return null;
}

export function useDraggablePanel(
  initialPosition: Position,
  storageKey: string,
  headerHeight = 0,
  legacyStorageKey?: string,
) {
  const [position, setPosition] = useState<Position>(initialPosition);
  const committedRef = useRef(initialPosition);
  const elementRef = useRef<HTMLElement | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const drag = useRef({
    active: false,
    startX: 0,
    startY: 0,
    finalTop: 0,
    finalLeft: 0,
  });
  const rafId = useRef(0);

  const savePosition = useCallback(
    (next: Position) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // private browsing / quota
      }
    },
    [storageKey],
  );

  useEffect(() => {
    const stored =
      readStoredPosition(storageKey) ??
      (legacyStorageKey ? readStoredPosition(legacyStorageKey) : null);
    if (!stored) return;
    committedRef.current = stored;
    setPosition(stored);
    if (legacyStorageKey && !readStoredPosition(storageKey)) {
      savePosition(stored);
    }
  }, [legacyStorageKey, savePosition, storageKey]);

  const dragRef = useCallback((el: HTMLElement | null) => {
    elementRef.current = el;
    if (el) el.style.touchAction = "none";
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (drag.current.active) return;
      const composed = e.nativeEvent.composedPath() as EventTarget[];
      if (
        composed.some(
          (node) =>
            node instanceof HTMLElement &&
            node !== e.currentTarget &&
            node.matches('button, input, select, textarea, a, [role="button"]'),
        )
      ) {
        return;
      }

      e.preventDefault();
      const el = e.currentTarget;
      tryPointerCapture(el, e.pointerId);
      sizeRef.current = { w: el.offsetWidth, h: el.offsetHeight };
      drag.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        finalTop: committedRef.current.top,
        finalLeft: committedRef.current.left,
      };

      const onMove = (evt: PointerEvent) => {
        if (!drag.current.active) return;
        cancelAnimationFrame(rafId.current);
        const x = evt.clientX;
        const y = evt.clientY;
        rafId.current = requestAnimationFrame(() => {
          const { startX, startY } = drag.current;
          const { top: cTop, left: cLeft } = committedRef.current;
          const clamped = clampPos(
            cTop + (y - startY),
            cLeft + (x - startX),
            sizeRef.current.w,
            sizeRef.current.h,
            headerHeight,
          );
          drag.current.finalTop = clamped.top;
          drag.current.finalLeft = clamped.left;
          el.style.transform = `translate3d(${Math.round(clamped.left - cLeft)}px, ${Math.round(clamped.top - cTop)}px, 0)`;
        });
      };

      const onEnd = () => {
        tryReleasePointerCapture(el, e.pointerId);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onEnd);
        el.removeEventListener("pointercancel", onEnd);
        if (!drag.current.active) return;
        drag.current.active = false;
        cancelAnimationFrame(rafId.current);
        el.style.transform = "";
        const next = {
          top: drag.current.finalTop,
          left: drag.current.finalLeft,
        };
        committedRef.current = next;
        setPosition(next);
        savePosition(next);
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onEnd);
      el.addEventListener("pointercancel", onEnd);
    },
    [headerHeight, savePosition],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (!ARROW_KEYS.has(e.key)) return;
      const el = elementRef.current;
      if (!el) return;
      e.preventDefault();
      const step = e.shiftKey ? NUDGE_SHIFT : NUDGE;
      let { top, left } = committedRef.current;
      if (e.key === "ArrowUp") top -= step;
      if (e.key === "ArrowDown") top += step;
      if (e.key === "ArrowLeft") left -= step;
      if (e.key === "ArrowRight") left += step;
      const next = clampPos(
        top,
        left,
        el.offsetWidth,
        el.offsetHeight,
        headerHeight,
      );
      committedRef.current = next;
      setPosition(next);
      savePosition(next);
    },
    [headerHeight, savePosition],
  );

  return { position, dragRef, handlePointerDown, handleKeyDown };
}
