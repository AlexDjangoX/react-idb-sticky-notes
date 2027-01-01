import { Plus, X } from "lucide-react";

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
      <div className={cn(STICKY_CHROME_HEADER_CLASS, "px-3 py-2")}>
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {messages.dockTitle}
        </h2>
        <div className="flex items-center gap-1">
          <IconButton
            data-testid="sticky-notes-dock-add"
            aria-label={messages.addNote}
            tooltip={messages.addNote}
            onClick={onAddNote}
            className="size-8 p-0"
          >
            <Plus className="size-4" />
          </IconButton>
          <IconButton
            data-testid="sticky-notes-dock-close"
            aria-label={messages.closeDock}
            tooltip={messages.closeDock}
            onClick={onClose}
            className="size-8 p-0"
          >
            <X className="size-4" />
          </IconButton>
        </div>
      </div>

      {hasNotes && (
        <div className="flex gap-1 border-b border-gray-200 px-3 py-1.5 dark:border-gray-700">
          <button
            type="button"
            data-testid="sticky-notes-dock-show-all"
            className="h-7 rounded-md px-2 text-xs text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            onClick={onShowAll}
          >
            {messages.showAll}
          </button>
          <button
            type="button"
            data-testid="sticky-notes-dock-hide-all"
            className="h-7 rounded-md px-2 text-xs text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            onClick={onHideAll}
          >
            {messages.hideAll}
          </button>
        </div>
      )}
    </>
  );
}
