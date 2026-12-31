import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

import { useStickyNotesMessages } from '../../i18n/MessagesContext';
import { cn } from '../../lib/cn';
import {
  STICKY_NOTE_COPY_FEEDBACK_MS,
  stickyNoteToolbarCopiedIconButtonClass,
  stickyNoteToolbarCopyIconButtonClass,
  stickyNoteToolbarIconGlyphClass,
} from '../../model/constants';
import { IconButton } from '../../ui/IconButton';

type StickyNoteCopyButtonProps = {
  content: string;
};

export function StickyNoteCopyButton({ content }: StickyNoteCopyButtonProps) {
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
  }, [content]);

  return (
    <IconButton
      data-testid="sticky-note-copy"
      onMouseDown={(event) => event.preventDefault()}
      onClick={handleCopy}
      aria-label={copied ? messages.copiedNoteContent : messages.copyNoteContent}
      className={cn(
        stickyNoteToolbarCopyIconButtonClass,
        copied && stickyNoteToolbarCopiedIconButtonClass,
      )}
    >
      {copied ? (
        <Check className={stickyNoteToolbarIconGlyphClass} strokeWidth={2.25} />
      ) : (
        <Copy className={stickyNoteToolbarIconGlyphClass} strokeWidth={2.25} />
      )}
    </IconButton>
  );
}
