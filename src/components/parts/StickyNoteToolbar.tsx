import { Eye, EyeOff, NotepadText, PencilLine } from 'lucide-react';

import { useStickyNotesMessages } from '../../i18n/MessagesContext';
import {
  STICKY_CHROME_ICON_BUTTON_CLASS,
  STICKY_CHROME_ICON_GLYPH_CLASS,
} from '../../model/constants';
import { ConfirmDelete } from '../../ui/ConfirmDelete';
import { IconButton } from '../../ui/IconButton';
import { StickyNoteCopyButton } from './StickyNoteCopyButton';

type StickyNoteToolbarProps = {
  content: string;
  hasContent: boolean;
  showContentPreview: boolean;
  isVisible: boolean;
  onToggleContentEdit: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
};

export function StickyNoteToolbar({
  content,
  hasContent,
  showContentPreview,
  isVisible,
  onToggleContentEdit,
  onToggleVisibility,
  onDelete,
}: StickyNoteToolbarProps) {
  const messages = useStickyNotesMessages();

  return (
    <div
      className="flex shrink-0 items-center gap-0.5"
      onPointerDown={(event) => event.stopPropagation()}
    >
      {hasContent && (
        <>
          <StickyNoteCopyButton content={content} />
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
            className={STICKY_CHROME_ICON_BUTTON_CLASS}
          >
            {showContentPreview ? (
              <PencilLine className={STICKY_CHROME_ICON_GLYPH_CLASS} />
            ) : (
              <NotepadText className={STICKY_CHROME_ICON_GLYPH_CLASS} />
            )}
          </IconButton>
        </>
      )}
      <IconButton
        data-testid="sticky-note-visibility"
        onClick={onToggleVisibility}
        aria-label={isVisible ? messages.hideNote : messages.showNote}
        tooltip={isVisible ? messages.hideNote : messages.showNote}
        aria-pressed={isVisible}
        className={STICKY_CHROME_ICON_BUTTON_CLASS}
      >
        {isVisible ? (
          <Eye className={STICKY_CHROME_ICON_GLYPH_CLASS} />
        ) : (
          <EyeOff className={STICKY_CHROME_ICON_GLYPH_CLASS} />
        )}
      </IconButton>
      <ConfirmDelete
        onConfirm={onDelete}
        testId="sticky-note-delete"
      />
    </div>
  );
}
