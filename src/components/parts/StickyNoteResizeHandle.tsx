import type { DragHandleProps } from "../../hooks/useDrag";
import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { Tooltip } from "../../ui/Tooltip";

type StickyNoteResizeHandleProps = {
  resizeHandleProps: DragHandleProps;
};

export function StickyNoteResizeHandle({
  resizeHandleProps,
}: StickyNoteResizeHandleProps) {
  const messages = useStickyNotesMessages();

  return (
    <Tooltip
      label={messages.resizeNote}
      className="risn:absolute risn:right-0 risn:bottom-0"
    >
      <button
        {...resizeHandleProps}
        type="button"
        aria-label={messages.resizeNote}
        data-testid="sticky-note-resize-handle"
        className="resize-handle risn:size-4 risn:cursor-se-resize risn:touch-none risn:border-0 risn:bg-transparent risn:p-0"
        // Keep focus in the editor while resizing.
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => e.preventDefault()}
      />
    </Tooltip>
  );
}
