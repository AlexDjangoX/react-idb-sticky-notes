import { Eye, EyeOff, NotepadText, PencilLine } from "../../ui/icons";

import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import {
  STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
  STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS,
  STICKY_NOTE_HEADER_ISLAND_CLASS,
} from "../../model/constants";
import { ConfirmDelete } from "../../ui/ConfirmDelete";
import { IconButton } from "../../ui/IconButton";
import { StickyNoteCopyButton } from "./StickyNoteCopyButton";
import { StickyNoteMarkdownHelp } from "./StickyNoteMarkdownHelp";

type StickyNoteToolbarProps = {
  content: string;
  hasContent: boolean;
  showContentPreview: boolean;
  isVisible: boolean;
  onToggleContentEdit: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
  onActivate?: () => void;
};

export function StickyNoteToolbar({
  content,
  hasContent,
  showContentPreview,
  isVisible,
  onToggleContentEdit,
  onToggleVisibility,
  onDelete,
  onActivate,
}: StickyNoteToolbarProps) {
  const messages = useStickyNotesMessages();

  return (
    <div
      className={cn(
        STICKY_NOTE_HEADER_ISLAND_CLASS,
        "risn:min-w-0 risn:shrink risn:flex-nowrap risn:gap-0.5",
      )}
      style={{ flexWrap: "nowrap", minWidth: 0 }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <StickyNoteMarkdownHelp onActivate={onActivate} />
      {hasContent && (
        <>
          <StickyNoteCopyButton content={content} onActivate={onActivate} />
          <IconButton
            data-testid="sticky-note-content-toggle-edit"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onToggleContentEdit}
            aria-label={
              showContentPreview
                ? messages.editNoteContent
                : messages.previewNoteContent
            }
            tooltip={
              showContentPreview
                ? messages.editNoteContent
                : messages.previewNoteContent
            }
            className={STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS}
          >
            {showContentPreview ? (
              <PencilLine
                className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
                strokeWidth={2.25}
              />
            ) : (
              <NotepadText
                className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
                strokeWidth={2.25}
              />
            )}
          </IconButton>
        </>
      )}
      <IconButton
        data-testid="sticky-note-visibility"
        onClick={() => {
          onActivate?.();
          onToggleVisibility();
        }}
        aria-label={isVisible ? messages.hideNote : messages.showNote}
        tooltip={isVisible ? messages.hideNote : messages.showNote}
        aria-pressed={isVisible}
        className={STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS}
      >
        {isVisible ? (
          <Eye
            className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
            strokeWidth={2.25}
          />
        ) : (
          <EyeOff
            className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
            strokeWidth={2.25}
          />
        )}
      </IconButton>
      <ConfirmDelete
        onConfirm={onDelete}
        testId="sticky-note-delete"
        className="risn:!rounded-full"
      />
    </div>
  );
}
