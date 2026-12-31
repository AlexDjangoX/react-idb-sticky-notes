import { useState } from 'react';
import { StickyNote } from 'lucide-react';

import { StickyNoteDragDropShell } from '../components/StickyNoteDragDropShell';
import { StickyNotesCanvas } from '../components/StickyNotesCanvas';
import { StickyNotesDock } from '../dock/StickyNotesDock';
import { useStickyNotesMessages } from '../i18n/MessagesContext';
import { IconButton } from '../ui/IconButton';

export type StickyNotesOverlayProps = {
  dockOpen?: boolean;
  onDockOpenChange?: (open: boolean) => void;
};

export function StickyNotesOverlay({
  dockOpen: dockOpenProp,
  onDockOpenChange,
}: StickyNotesOverlayProps = {}) {
  const messages = useStickyNotesMessages();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(true);
  const isControlled = dockOpenProp !== undefined;
  const dockOpen = isControlled ? dockOpenProp : uncontrolledOpen;

  const setDockOpen = (open: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(open);
    }
    onDockOpenChange?.(open);
  };

  return (
    <div
      data-testid="sticky-notes-overlay"
      className="pointer-events-none fixed inset-0 z-[9999]"
    >
      <div className="pointer-events-auto absolute right-4 bottom-4 z-[10050]">
        <IconButton
          data-testid="sticky-notes-dock-toggle"
          aria-label={dockOpen ? messages.hideNotes : messages.showNotes}
          tooltip={dockOpen ? messages.hideNotes : messages.showNotes}
          aria-pressed={dockOpen}
          onClick={() => setDockOpen(!dockOpen)}
          className="size-12 rounded-full border border-gray-200 bg-white text-gray-800 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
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
