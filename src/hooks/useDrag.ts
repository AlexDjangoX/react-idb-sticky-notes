import type React from "react";
import { useLayoutEffect, useRef, useState } from "react";

export type DragOffset = { x: number; y: number };

export type DragHandleProps = {
  onPointerDownCapture: (event: React.PointerEvent<HTMLElement>) => void;
  onClickCapture: (event: React.MouseEvent<HTMLElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
};

type UseDragOptions = {
  /** Pixels the pointer must travel before a drag starts. */
  threshold?: number;
  /**
   * Pixels moved by one arrow key press, five times as far with Shift.
   * Leave unset to turn keyboard movement off.
   */
  keyboardStep?: number;
  /** Ignore presses on buttons and form controls inside the handle. */
  ignoreControls?: boolean;
  onDragEnd: (offset: DragOffset, handle: HTMLElement) => void;
};

type Press = {
  handle: HTMLElement;
  pointerId: number;
  x: number;
  y: number;
};

const NO_OFFSET: DragOffset = { x: 0, y: 0 };

const ARROW_DIRECTIONS = new Map<string, DragOffset>([
  ["ArrowUp", { x: 0, y: -1 }],
  ["ArrowDown", { x: 0, y: 1 }],
  ["ArrowLeft", { x: -1, y: 0 }],
  ["ArrowRight", { x: 1, y: 0 }],
]);

const CONTROLS = 'button, input, select, textarea, a, [role="button"]';

function setCapture(handle: HTMLElement, pointerId: number, on: boolean) {
  try {
    if (on) handle.setPointerCapture(pointerId);
    else handle.releasePointerCapture(pointerId);
  } catch {
    // Capture is optional, because the window listeners still see the pointer.
  }
}

/**
 * Tracks a drag by mouse, touch, pen, or arrow keys. Spread `dragHandleProps`
 * on the element to grab, and shift your content by `offset` while dragging.
 */
export function useDrag({
  threshold = 0,
  keyboardStep,
  ignoreControls = false,
  onDragEnd,
}: UseDragOptions) {
  const [press, setPress] = useState<Press | null>(null);
  const [offset, setOffset] = useState<DragOffset | null>(null);
  // Stays true after a drag until the next press, so the click that follows
  // a drag does not activate a button inside the handle.
  const hasDraggedRef = useRef(false);
  const isDragging = offset !== null;

  useLayoutEffect(() => {
    if (!press) return;
    const { handle, pointerId } = press;
    const controller = new AbortController();
    const { signal } = controller;

    const offsetTo = (event: PointerEvent): DragOffset => ({
      x: event.clientX - press.x,
      y: event.clientY - press.y,
    });

    const finish = () => {
      controller.abort();
      setCapture(handle, pointerId, false);
      setPress(null);
      setOffset(null);
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const next = offsetTo(event);
      if (!hasDraggedRef.current) {
        if (Math.hypot(next.x, next.y) <= threshold) return;
        hasDraggedRef.current = true;
        setCapture(handle, pointerId, true);
      }
      setOffset(next);
    };

    const handleUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      finish();
      if (hasDraggedRef.current) onDragEnd(offsetTo(event), handle);
    };

    const handleCancel = (event: PointerEvent) => {
      if (event.pointerId === pointerId) finish();
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      finish();
    };

    window.addEventListener("pointermove", handleMove, { signal });
    window.addEventListener("pointerup", handleUp, { signal });
    window.addEventListener("pointercancel", handleCancel, { signal });
    window.addEventListener("keydown", handleEscape, { signal });
    window.addEventListener("blur", finish, { signal });

    return () => controller.abort();
  }, [press, threshold, onDragEnd]);

  const dragHandleProps: DragHandleProps = {
    // Capture phase, so a drag can also start on children that stop propagation.
    onPointerDownCapture(event) {
      const handle = event.currentTarget;
      // React bubbles events from portals that live elsewhere in the DOM.
      const target = event.target as Element;
      if (!handle.contains(target)) return;
      if (!event.isPrimary || event.button !== 0) return;
      // Touch drags often end without a click, so reset on any new press.
      hasDraggedRef.current = false;
      if (ignoreControls) {
        const control = target.closest(CONTROLS);
        if (control && handle.contains(control)) return;
      }

      setOffset(null);
      setPress({
        handle,
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      });
    },

    onClickCapture(event) {
      if (!hasDraggedRef.current) return;
      hasDraggedRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    },

    onKeyDown(event) {
      if (isDragging) return;
      hasDraggedRef.current = false;
      if (!keyboardStep || event.target !== event.currentTarget) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      const direction = ARROW_DIRECTIONS.get(event.key);
      if (!direction) return;

      event.preventDefault();
      const step = event.shiftKey ? keyboardStep * 5 : keyboardStep;
      onDragEnd(
        { x: direction.x * step, y: direction.y * step },
        event.currentTarget,
      );
    },
  };

  return { offset: offset ?? NO_OFFSET, isDragging, dragHandleProps };
}
