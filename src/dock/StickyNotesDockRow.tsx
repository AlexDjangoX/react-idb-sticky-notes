import { Eye, EyeOff } from "../ui/icons";

import { stickyNoteDockPreview } from "../content/stickyNoteFirstLine";
import { formatCreatedAt } from "../i18n/messages";
import { useStickyNotesMessages } from "../i18n/MessagesContext";
import { cn } from "../lib/cn";
import {
  STICKY_DOCK_CREATED_AT_CLASS,
  STICKY_DOCK_TITLE_CLASS,
} from "../model/constants";
import { stickyNoteColorClass } from "../model/noteColor";
import type { StickyNoteData } from "../model/types";
import { ConfirmDelete } from "../ui/ConfirmDelete";
import { IconButton } from "../ui/IconButton";
import { Tooltip } from "../ui/Tooltip";

type StickyNotesDockRowProps = {
  note: StickyNoteData;
  isFocused: boolean;
  onFocus: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
};

function formatDateLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function StickyNotesDockRow({
  note,
  isFocused,
  onFocus,
  onToggleVisibility,
  onDelete,
}: StickyNotesDockRowProps) {
  const messages = useStickyNotesMessages();
  const titleLine = stickyNoteDockPreview(note.content);
  const createdDate = new Date(note.createdAt);
  const createdLabel = formatDateLabel(note.createdAt);

  return (
    <li
      data-testid={`sticky-notes-dock-row-${note.id}`}
      className={cn(
        "risn:flex risn:w-full risn:min-w-0 risn:items-center risn:gap-1.5 risn:border-b risn:border-gray-200 risn:px-3 risn:py-2 risn:dark:border-gray-800",
        isFocused && "risn:bg-amber-50/80 risn:dark:bg-amber-950/30",
      )}
    >
      <span
        className={cn(
          "risn:size-3 risn:shrink-0 risn:rounded-full",
          stickyNoteColorClass(note.color),
        )}
        aria-hidden
      />
      <Tooltip
        label={titleLine || messages.untitledNote}
        className="risn:min-w-0 risn:flex-1"
      >
        <button
          type="button"
          data-testid={`sticky-notes-dock-row-focus-${note.id}`}
          className="risn:min-w-0 risn:w-full risn:overflow-hidden risn:text-left"
          onClick={onFocus}
        >
          <span
            data-testid={`sticky-notes-dock-preview-${note.id}`}
            className={STICKY_DOCK_TITLE_CLASS}
          >
            {titleLine || messages.untitledNote}
          </span>
        </button>
      </Tooltip>
      <time
        data-testid={`sticky-notes-dock-created-at-${note.id}`}
        dateTime={createdDate.toISOString()}
        className={STICKY_DOCK_CREATED_AT_CLASS}
        aria-label={formatCreatedAt(messages.createdAt, createdLabel)}
      >
        {createdLabel}
      </time>
      <IconButton
        data-testid={`sticky-note-visibility-toggle-${note.id}`}
        aria-label={note.visible ? messages.hideNote : messages.showNote}
        tooltip={note.visible ? messages.hideNote : messages.showNote}
        aria-pressed={note.visible}
        onClick={onToggleVisibility}
        className="risn:size-8 risn:shrink-0 risn:p-0"
      >
        {note.visible ? (
          <Eye className="risn:size-4" />
        ) : (
          <EyeOff className="risn:size-4 risn:text-gray-400" />
        )}
      </IconButton>
      <ConfirmDelete
        onConfirm={onDelete}
        testId={`sticky-notes-dock-delete-${note.id}`}
        className="risn:size-8 risn:p-0"
      />
    </li>
  );
}
