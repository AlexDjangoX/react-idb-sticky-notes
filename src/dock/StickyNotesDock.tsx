import { useStickyNotesMessages } from '../i18n/MessagesContext';
import { STICKY_HEADER_HEIGHT } from '../model/constants';
import { useStickyNotes } from '../session/stickyNotesContext';
import { DraggablePanel } from '../ui/DraggablePanel';
import { StickyNotesDockHeader } from './StickyNotesDockHeader';
import { StickyNotesDockRow } from './StickyNotesDockRow';

type StickyNotesDockProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function StickyNotesDock({ open, onOpenChange }: StickyNotesDockProps) {
  const messages = useStickyNotesMessages();
  const {
    notes,
    focusedNoteId,
    addNote,
    toggleNoteVisibility,
    deleteNote,
    focusNote,
    showAllNotes,
    hideAllNotes,
  } = useStickyNotes();

  return (
    <div
      hidden={!open}
      className="pointer-events-auto"
      style={{ pointerEvents: 'auto' }}
      data-testid="sticky-notes-dock"
      aria-hidden={!open}
    >
      <DraggablePanel
        initialPosition={{ top: 120, left: 24 }}
        storageKey="sticky-notes-dock-position"
        headerHeight={STICKY_HEADER_HEIGHT}
        className="w-84 max-w-[calc(100vw-2rem)] min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white/95 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-900/95"
        ariaLabel={messages.dockAriaLabel}
      >
        <div className="flex w-full min-w-0 flex-col overflow-hidden">
          <StickyNotesDockHeader
            hasNotes={notes.length > 0}
            onClose={() => onOpenChange(false)}
            onAddNote={() => {
              onOpenChange(true);
              void addNote();
            }}
            onShowAll={() => void showAllNotes()}
            onHideAll={() => void hideAllNotes()}
          />

          <div className="h-64 min-w-0 overflow-x-hidden overflow-y-auto">
            <ul className="w-full min-w-0 divide-y divide-gray-100 dark:divide-gray-800">
              {notes.length === 0 ? (
                <li>
                  <p
                    className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                    data-testid="sticky-notes-dock-empty"
                  >
                    {messages.dockEmpty}
                  </p>
                </li>
              ) : (
                notes.map((note) => (
                  <StickyNotesDockRow
                    key={note.id}
                    note={note}
                    isFocused={focusedNoteId === note.id}
                    onFocus={() =>
                      void focusNote(note.id, { revealIfHidden: true })
                    }
                    onToggleVisibility={() =>
                      void toggleNoteVisibility(note.id)
                    }
                    onDelete={() => void deleteNote(note.id)}
                  />
                ))
              )}
            </ul>
          </div>
        </div>
      </DraggablePanel>
    </div>
  );
}
