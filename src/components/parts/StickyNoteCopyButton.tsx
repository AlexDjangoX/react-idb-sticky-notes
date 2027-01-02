import { useEffect, useState } from "react";

import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import {
  STICKY_NOTE_COPY_FEEDBACK_MS,
  STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
  STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS,
  STICKY_NOTE_HEADER_COPIED_ACTION_CLASS,
} from "../../model/constants";
import { IconButton } from "../../ui/IconButton";
import { Check, Copy } from "../../ui/icons";

export function StickyNoteCopyButton({ content }: { content: string }) {
  const messages = useStickyNotesMessages();
  // Counting copies restarts the timer when the button is pressed again.
  const [copies, setCopies] = useState(0);
  const copied = copies > 0;
  const Icon = copied ? Check : Copy;

  useEffect(() => {
    if (copies === 0) return;
    const timer = setTimeout(() => setCopies(0), STICKY_NOTE_COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copies]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopies((count) => count + 1);
    } catch {
      // clipboard may be denied
    }
  };

  return (
    <IconButton
      data-testid="sticky-note-copy"
      onMouseDown={(event) => event.preventDefault()}
      onClick={handleCopy}
      aria-label={
        copied ? messages.copiedNoteContent : messages.copyNoteContent
      }
      className={cn(
        STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
        copied && STICKY_NOTE_HEADER_COPIED_ACTION_CLASS,
      )}
    >
      <Icon
        className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
        strokeWidth={2.25}
      />
    </IconButton>
  );
}
