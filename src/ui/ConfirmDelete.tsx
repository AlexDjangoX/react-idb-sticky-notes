import { useState } from 'react';
import { Ban, CircleCheckBig, Trash2 } from 'lucide-react';

import { useStickyNotesMessages } from '../i18n/MessagesContext';

type ConfirmDeleteProps = {
  onConfirm: () => void;
  testId?: string;
  iconSize?: number;
};

export function ConfirmDelete({
  onConfirm,
  testId,
  iconSize = 14,
}: ConfirmDeleteProps) {
  const messages = useStickyNotesMessages();
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className="shrink-0"
      data-testid={testId}
      onPointerDown={(event) => event.stopPropagation()}
    >
      {confirming ? (
        <div className="flex flex-row-reverse items-center gap-1">
          <button
            type="button"
            data-testid="delete-cancel-button"
            aria-label={messages.cancel}
            className="flex size-6 items-center justify-center rounded-full bg-linear-to-br from-emerald-500 to-green-600 text-white"
            onClick={() => setConfirming(false)}
          >
            <Ban size={13} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            data-testid="delete-confirm-button"
            aria-label={messages.confirmDelete}
            className="flex size-6 items-center justify-center rounded-full bg-linear-to-br from-red-500 to-red-600 text-white"
            onClick={() => {
              setConfirming(false);
              onConfirm();
            }}
          >
            <CircleCheckBig size={13} strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          data-testid="delete-initiate-button"
          aria-label={messages.delete}
          className="flex size-6 cursor-pointer items-center justify-center rounded-full text-red-500 hover:bg-red-50 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-950/50"
          onClick={() => setConfirming(true)}
        >
          <Trash2 size={iconSize} strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
