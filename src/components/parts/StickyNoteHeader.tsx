import type { DragHandleProps } from "../../hooks/useDrag";
import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import {
  STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
  STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS,
  STICKY_NOTE_HEADER_CLASS,
  STICKY_NOTE_HEADER_ISLAND_CLASS,
} from "../../model/constants";
import { ConfirmDelete } from "../../ui/ConfirmDelete";
import { IconButton } from "../../ui/IconButton";
import { Eye, NotepadText, PencilLine } from "../../ui/icons";
import { StickyNoteColorPicker } from "./StickyNoteColorPicker";
import { StickyNoteCopyButton } from "./StickyNoteCopyButton";
import { StickyNoteMarkdownHelp } from "./StickyNoteMarkdownHelp";

type StickyNoteHeaderProps = {
  dragHandleProps: DragHandleProps;
  isDragging: boolean;
  color: string;
  content: string;
  showPreview: boolean;
  onColorChange: (color: string) => void;
  onToggleEdit: () => void;
  onHide: () => void;
  onDelete: () => void;
};

export function StickyNoteHeader({
  dragHandleProps,
  isDragging,
  color,
  content,
  showPreview,
  onColorChange,
  onToggleEdit,
  onHide,
  onDelete,
}: StickyNoteHeaderProps) {
  const messages = useStickyNotesMessages();
  const EditIcon = showPreview ? PencilLine : NotepadText;

  return (
    <div
      {...dragHandleProps}
      data-testid="sticky-note-header"
      role="group"
      tabIndex={0}
      aria-label={messages.dragNote}
      className={cn(
        STICKY_NOTE_HEADER_CLASS,
        "risn:shrink-0 risn:touch-none risn:select-none risn:outline-none risn:focus-visible:ring-2 risn:focus-visible:ring-amber-400/70 risn:focus-visible:ring-inset",
        isDragging
          ? "risn:cursor-grabbing risn:*:pointer-events-none"
          : "risn:cursor-grab risn:active:cursor-grabbing",
      )}
    >
      <StickyNoteColorPicker
        selectedColor={color}
        onColorChange={onColorChange}
      />
      <div
        className={cn(
          STICKY_NOTE_HEADER_ISLAND_CLASS,
          "risn:min-w-0 risn:shrink risn:flex-nowrap risn:gap-0.5",
        )}
        style={{ flexWrap: "nowrap", minWidth: 0 }}
      >
        <StickyNoteMarkdownHelp />
        {content.trim() && (
          <>
            <StickyNoteCopyButton content={content} />
            <IconButton
              data-testid="sticky-note-content-toggle-edit"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onToggleEdit}
              aria-label={
                showPreview
                  ? messages.editNoteContent
                  : messages.previewNoteContent
              }
              className={STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS}
            >
              <EditIcon
                className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
                strokeWidth={2.25}
              />
            </IconButton>
          </>
        )}
        <IconButton
          data-testid="sticky-note-visibility"
          onClick={onHide}
          aria-label={messages.hideNote}
          aria-pressed
          className={STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS}
        >
          <Eye
            className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
            strokeWidth={2.25}
          />
        </IconButton>
        <ConfirmDelete
          onConfirm={onDelete}
          testId="sticky-note-delete"
          className="risn:!rounded-full"
        />
      </div>
    </div>
  );
}
