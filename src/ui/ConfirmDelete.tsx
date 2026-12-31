import { useState } from 'react';
import { Ban, CircleCheckBig, Trash2 } from 'lucide-react';

import { useStickyNotesMessages } from '../i18n/MessagesContext';
import { cn } from '../lib/cn';
import {
  STICKY_CHROME_ICON_BUTTON_CLASS,
  STICKY_CHROME_ICON_GLYPH_CLASS,
} from '../model/constants';
import { IconButton } from './IconButton';

type ConfirmDeleteProps = {
  onConfirm: () => void;
  testId?: string;
  className?: string;
};

export function ConfirmDelete({
  onConfirm,
  testId,
  className,
}: ConfirmDeleteProps) {
  const messages = useStickyNotesMessages();
  const [confirming, setConfirming] = useState(false);
  const buttonClass = cn(STICKY_CHROME_ICON_BUTTON_CLASS, className);

  return (
    <div
      className="shrink-0"
      data-testid={testId}
      onPointerDown={(event) => event.stopPropagation()}
    >
      {confirming ? (
        <div className="flex flex-row-reverse items-center gap-0.5">
          <IconButton
            data-testid="delete-cancel-button"
            aria-label={messages.cancel}
            tooltip={messages.cancel}
            className={buttonClass}
            onClick={() => setConfirming(false)}
          >
            <Ban className={STICKY_CHROME_ICON_GLYPH_CLASS} />
          </IconButton>
          <IconButton
            data-testid="delete-confirm-button"
            aria-label={messages.confirmDelete}
            tooltip={messages.confirmDelete}
            className={cn(
              buttonClass,
              'bg-red-600 text-white hover:bg-red-700 hover:text-white dark:bg-red-600 dark:text-white dark:hover:bg-red-500',
            )}
            onClick={() => {
              setConfirming(false);
              onConfirm();
            }}
          >
            <CircleCheckBig className={STICKY_CHROME_ICON_GLYPH_CLASS} />
          </IconButton>
        </div>
      ) : (
        <IconButton
          data-testid="delete-initiate-button"
          aria-label={messages.deleteNote}
          tooltip={messages.deleteNote}
          className={cn(
            buttonClass,
            'text-red-500 hover:bg-red-50 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-950/40',
          )}
          onClick={() => setConfirming(true)}
        >
          <Trash2 className={STICKY_CHROME_ICON_GLYPH_CLASS} />
        </IconButton>
      )}
    </div>
  );
}
