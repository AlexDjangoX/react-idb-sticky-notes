import { StickyNote } from "lucide-react";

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
        "size-12 rounded-full border border-gray-200 bg-white text-gray-800 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100",
        className,
      )}
    >
      <StickyNote className="size-5" />
    </IconButton>
  );
}
