import { Eye, EyeOff, NotepadText, PencilLine } from 'lucide-react';

import { useStickyNotesMessages } from '../../i18n/MessagesContext';
import {
  stickyNoteToolbarEditIconButtonClass,
  stickyNoteToolbarIconGlyphClass,
  stickyNoteToolbarVisibilityIconButtonClass,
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
    <div className="flex items-center gap-0.5">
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
            className={stickyNoteToolbarEditIconButtonClass}
          >
            {showContentPreview ? (
              <PencilLine
                className={stickyNoteToolbarIconGlyphClass}
                strokeWidth={2.25}
              />
            ) : (
              <NotepadText
                className={stickyNoteToolbarIconGlyphClass}
                strokeWidth={2.25}
              />
            )}
          </IconButton>
        </>
      )}
      <IconButton
        data-testid="sticky-note-visibility"
        onClick={onToggleVisibility}
        aria-label={isVisible ? messages.hideNote : messages.showNote}
        aria-pressed={isVisible}
        className={stickyNoteToolbarVisibilityIconButtonClass}
      >
        {isVisible ? (
          <Eye className={stickyNoteToolbarIconGlyphClass} strokeWidth={2.25} />
        ) : (
          <EyeOff
            className={stickyNoteToolbarIconGlyphClass}
            strokeWidth={2.25}
          />
        )}
      </IconButton>
      <ConfirmDelete
        onConfirm={onDelete}
        testId="sticky-note-delete"
      />
    </div>
  );
}
