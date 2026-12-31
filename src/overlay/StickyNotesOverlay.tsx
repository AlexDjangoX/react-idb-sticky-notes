import { useState } from 'react';
import { StickyNote } from 'lucide-react';

import { StickyNoteDragDropShell } from '../components/StickyNoteDragDropShell';
import { StickyNotesCanvas } from '../components/StickyNotesCanvas';
import { StickyNotesDock } from '../dock/StickyNotesDock';
import { useStickyNotesMessages } from '../i18n/MessagesContext';
import { IconButton } from '../ui/IconButton';

export function StickyNotesOverlay() {
  const messages = useStickyNotesMessages();
  const [dockOpen, setDockOpen] = useState(true);

  return (
    <div
      data-testid="sticky-notes-overlay"
      className="pointer-events-none fixed inset-0 z-[9999]"
    >
      <div className="pointer-events-auto absolute right-4 bottom-4">
        <IconButton
          data-testid="sticky-notes-add-button"
          aria-label={messages.toggleNotes}
          aria-pressed={dockOpen}
          onClick={() => setDockOpen((open) => !open)}
          className="size-10 rounded-full border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          <StickyNote className="size-5" />
        </IconButton>
      </div>
      <StickyNoteDragDropShell>
        <StickyNotesDock open={dockOpen} onOpenChange={setDockOpen} />
        <StickyNotesCanvas />
      </StickyNoteDragDropShell>
    </div>
  );
}
