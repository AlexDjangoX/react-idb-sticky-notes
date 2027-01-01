import type React from "react";

import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { Tooltip } from "../../ui/Tooltip";

type StickyNoteResizeHandleProps = {
  onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
};

export function StickyNoteResizeHandle({
  onPointerDown,
}: StickyNoteResizeHandleProps) {
  const messages = useStickyNotesMessages();

  return (
    <Tooltip
      label={messages.resizeNote}
      className="risn:absolute risn:right-0 risn:bottom-0"
    >
      <button
        type="button"
        aria-label={messages.resizeNote}
        data-testid="sticky-note-resize-handle"
        className="resize-handle risn:size-4 risn:cursor-se-resize risn:touch-none risn:border-0 risn:bg-transparent risn:p-0"
        onPointerDown={onPointerDown}
        onClick={(e) => e.preventDefault()}
      />
    </Tooltip>
  );
}
