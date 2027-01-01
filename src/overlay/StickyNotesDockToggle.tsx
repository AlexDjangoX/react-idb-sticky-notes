import { StickyNoteIcon } from "../ui/icons";

import { useStickyNotesMessages } from "../i18n/MessagesContext";
import { cn } from "../lib/cn";
import { IconButton } from "../ui/IconButton";

export type StickyNotesDockToggleProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
};

export function StickyNotesDockToggle({
  open,
  onOpenChange,
  className,
}: StickyNotesDockToggleProps) {
  const messages = useStickyNotesMessages();
  const label = open ? messages.hideNotes : messages.showNotes;

  return (
    <IconButton
      data-testid="sticky-notes-dock-toggle"
      aria-label={label}
      tooltip={label}
      aria-pressed={open}
      onClick={() => onOpenChange(!open)}
      className={cn(
        "risn:size-12 risn:rounded-full risn:border risn:border-gray-200 risn:bg-white risn:text-gray-800 risn:shadow-lg risn:dark:border-gray-700 risn:dark:bg-gray-900 risn:dark:text-gray-100",
        className,
      )}
    >
      <StickyNoteIcon className="risn:size-5" />
    </IconButton>
  );
}
