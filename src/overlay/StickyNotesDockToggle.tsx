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
        "risn:size-12 risn:rounded-xl risn:border risn:border-yellow-400/80 risn:bg-yellow-200 risn:text-yellow-950 risn:shadow-lg risn:shadow-yellow-900/20 risn:dark:border-yellow-500/70 risn:dark:bg-yellow-300",
        className,
      )}
    >
      <StickyNoteIcon className="risn:size-8" />
    </IconButton>
  );
}
