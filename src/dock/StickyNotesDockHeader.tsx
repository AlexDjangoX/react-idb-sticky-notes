import { Plus, X } from "../ui/icons";

import { useStickyNotesMessages } from "../i18n/MessagesContext";
import { cn } from "../lib/cn";
import { STICKY_CHROME_HEADER_CLASS } from "../model/constants";
import { IconButton } from "../ui/IconButton";

type StickyNotesDockHeaderProps = {
  hasNotes: boolean;
  onClose: () => void;
  onAddNote: () => void;
  onShowAll: () => void;
  onHideAll: () => void;
};

export function StickyNotesDockHeader({
  hasNotes,
  onClose,
  onAddNote,
  onShowAll,
  onHideAll,
}: StickyNotesDockHeaderProps) {
  const messages = useStickyNotesMessages();

  return (
    <>
      <div className={cn(STICKY_CHROME_HEADER_CLASS, "risn:px-3 risn:py-2")}>
        <h2 className="risn:text-sm risn:font-semibold risn:text-gray-900 risn:dark:text-gray-100">
          {messages.dockTitle}
        </h2>
        <div className="risn:flex risn:items-center risn:gap-1">
          <IconButton
            data-testid="sticky-notes-dock-add"
            aria-label={messages.addNote}
            tooltip={messages.addNote}
            onClick={onAddNote}
            className="risn:size-8 risn:p-0"
          >
            <Plus className="risn:size-4" />
          </IconButton>
          <IconButton
            data-testid="sticky-notes-dock-close"
            aria-label={messages.closeDock}
            tooltip={messages.closeDock}
            onClick={onClose}
            className="risn:size-8 risn:p-0"
          >
            <X className="risn:size-4" />
          </IconButton>
        </div>
      </div>

      {hasNotes && (
        <div className="risn:flex risn:gap-1 risn:border-b risn:border-gray-200 risn:px-3 risn:py-1.5 risn:dark:border-gray-700">
          <button
            type="button"
            data-testid="sticky-notes-dock-show-all"
            className="risn:h-7 risn:rounded-md risn:px-2 risn:text-xs risn:text-gray-700 risn:hover:bg-gray-100 risn:dark:text-gray-200 risn:dark:hover:bg-gray-800"
            onClick={onShowAll}
          >
            {messages.showAll}
          </button>
          <button
            type="button"
            data-testid="sticky-notes-dock-hide-all"
            className="risn:h-7 risn:rounded-md risn:px-2 risn:text-xs risn:text-gray-700 risn:hover:bg-gray-100 risn:dark:text-gray-200 risn:dark:hover:bg-gray-800"
            onClick={onHideAll}
          >
            {messages.hideAll}
          </button>
        </div>
      )}
    </>
  );
}
