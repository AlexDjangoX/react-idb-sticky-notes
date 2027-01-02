import { useEffect, useState, type ReactNode } from "react";

import { clamp, readViewport } from "../geometry";
import { useDrag, type DragOffset } from "../hooks/useDrag";

type Position = { top: number; left: number };
type Size = { width: number; height: number };

type DraggablePanelProps = {
  children: ReactNode;
  initialPosition: Position;
  storageKey: string;
  legacyStorageKey?: string;
  className?: string;
  ariaLabel: string;
  /** Smallest allowed distance from the top of the viewport. */
  minTop?: number;
};

const KEYBOARD_STEP = 4;

function readStoredPosition(key: string | undefined): Position | null {
  if (!key) return null;
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return null;
    const { top, left } = JSON.parse(saved) as Partial<Position>;
    if (typeof top !== "number" || typeof left !== "number") return null;
    return Number.isFinite(top) && Number.isFinite(left) ? { top, left } : null;
  } catch {
    return null;
  }
}

function storePosition(key: string, position: Position) {
  try {
    localStorage.setItem(key, JSON.stringify(position));
  } catch {
    // private browsing / quota
  }
}

function measure(element: HTMLElement): Size {
  return { width: element.offsetWidth, height: element.offsetHeight };
}

/** A fixed panel the user can move. Its position is kept in localStorage. */
export function DraggablePanel({
  children,
  initialPosition,
  storageKey,
  legacyStorageKey,
  className,
  ariaLabel,
  minTop = 0,
}: DraggablePanelProps) {
  const [position, setPosition] = useState(
    () =>
      readStoredPosition(storageKey) ??
      readStoredPosition(legacyStorageKey) ??
      initialPosition,
  );
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useEffect(() => {
    const legacy = readStoredPosition(legacyStorageKey);
    if (legacy && !readStoredPosition(storageKey)) {
      storePosition(storageKey, legacy);
    }
  }, [storageKey, legacyStorageKey]);

  const moveBy = (offset: DragOffset, panel: Size): Position => {
    const viewport = readViewport();
    return {
      top: clamp(
        position.top + offset.y,
        minTop,
        viewport.height - panel.height,
      ),
      left: clamp(position.left + offset.x, 0, viewport.width - panel.width),
    };
  };

  const { offset, isDragging, dragHandleProps } = useDrag({
    keyboardStep: KEYBOARD_STEP,
    ignoreControls: true,
    onDragEnd: (delta, handle) => {
      const next = moveBy(delta, measure(handle));
      setPosition(next);
      storePosition(storageKey, next);
    },
  });

  const shown = isDragging ? moveBy(offset, size) : position;

  return (
    <div
      {...dragHandleProps}
      onPointerDownCapture={(event) => {
        setSize(measure(event.currentTarget));
        dragHandleProps.onPointerDownCapture(event);
      }}
      className={className}
      style={{
        position: "fixed",
        top: `${shown.top}px`,
        left: `${shown.left}px`,
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
      }}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}
