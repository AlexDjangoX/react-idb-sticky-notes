import type React from 'react';

import { useStickyNotesMessages } from '../../i18n/MessagesContext';

type StickyNoteResizeHandleProps = {
  onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
};

export function StickyNoteResizeHandle({
  onPointerDown,
}: StickyNoteResizeHandleProps) {
  const messages = useStickyNotesMessages();

  return (
    <button
      type="button"
      aria-label={messages.resizeNote}
      data-testid="sticky-note-resize-handle"
      className="resize-handle absolute right-0 bottom-0 size-4 cursor-se-resize touch-none border-0 bg-transparent p-0"
      onPointerDown={onPointerDown}
      onClick={(e) => e.preventDefault()}
    />
  );
}
