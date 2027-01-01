import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "../../ui/icons";

import { useStickyNotesMessages } from "../../i18n/MessagesContext";
import { cn } from "../../lib/cn";
import {
  STICKY_NOTE_COPY_FEEDBACK_MS,
  STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
  STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS,
  STICKY_NOTE_HEADER_COPIED_ACTION_CLASS,
} from "../../model/constants";
import { IconButton } from "../../ui/IconButton";

type StickyNoteCopyButtonProps = {
  content: string;
  onActivate?: () => void;
};

export function StickyNoteCopyButton({
  content,
  onActivate,
}: StickyNoteCopyButtonProps) {
  const messages = useStickyNotesMessages();
  const [copied, setCopied] = useState(false);
  const isMountedRef = useRef(true);
  const copyResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyResetTimerRef.current) {
        clearTimeout(copyResetTimerRef.current);
        copyResetTimerRef.current = null;
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    onActivate?.();
    try {
      await navigator.clipboard.writeText(content);
      if (!isMountedRef.current) return;
      setCopied(true);
      if (copyResetTimerRef.current) {
        clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = setTimeout(() => {
        copyResetTimerRef.current = null;
        setCopied(false);
      }, STICKY_NOTE_COPY_FEEDBACK_MS);
    } catch {
      // clipboard may be denied
    }
  }, [content, onActivate]);

  return (
    <IconButton
      data-testid="sticky-note-copy"
      onMouseDown={(event) => event.preventDefault()}
      onClick={handleCopy}
      aria-label={
        copied ? messages.copiedNoteContent : messages.copyNoteContent
      }
      tooltip={copied ? messages.copiedNoteContent : messages.copyNoteContent}
      className={cn(
        STICKY_NOTE_HEADER_ACTION_BUTTON_CLASS,
        copied && STICKY_NOTE_HEADER_COPIED_ACTION_CLASS,
      )}
    >
      {copied ? (
        <Check
          className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
          strokeWidth={2.25}
        />
      ) : (
        <Copy
          className={STICKY_NOTE_HEADER_ACTION_GLYPH_CLASS}
          strokeWidth={2.25}
        />
      )}
    </IconButton>
  );
}
