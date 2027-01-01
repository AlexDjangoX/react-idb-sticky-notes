import type { ReactNode } from "react";

import { useDraggablePanel } from "./useDraggablePanel";

type DraggablePanelProps = {
  children: ReactNode;
  initialPosition?: { top: number; left: number };
  storageKey: string;
  legacyStorageKey?: string;
  className?: string;
  ariaLabel?: string;
  headerHeight?: number;
};

export function DraggablePanel({
  children,
  initialPosition = { top: 0, left: 0 },
  storageKey,
  legacyStorageKey,
  className = "",
  ariaLabel = "Draggable panel",
  headerHeight = 0,
}: DraggablePanelProps) {
  const { position, dragRef, handlePointerDown, handleKeyDown } =
    useDraggablePanel(
      initialPosition,
      storageKey,
      headerHeight,
      legacyStorageKey,
    );

  return (
    <div
      ref={dragRef}
      className={className}
      style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        cursor: "grab",
        userSelect: "none",
      }}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}
