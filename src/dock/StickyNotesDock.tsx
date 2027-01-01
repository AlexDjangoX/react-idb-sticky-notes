import { STICKY_CHROME_SURFACE_CLASS, STICKY_HEADER_HEIGHT } from "../model/constants";
import { useStickyNotesHostConfig } from "../session/hostConfig";
import { useStickyNotes } from "../session/stickyNotesContext";
import {
  STICKY_NOTES_LEGACY_DOCK_STORAGE_KEY,
  stickyNotesDockStorageKey,
} from "../theme/colorScheme";
import { useStickyNotesMessages } from "../i18n/MessagesContext";
import { DraggablePanel } from "../ui/DraggablePanel";
import { StickyNotesDockHeader } from "./StickyNotesDockHeader";
import { StickyNotesDockRow } from "./StickyNotesDockRow";

type StickyNotesDockProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function StickyNotesDock({ open, onOpenChange }: StickyNotesDockProps) {
  const messages = useStickyNotesMessages();
  const { databaseName } = useStickyNotesHostConfig();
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
      className={
        open ? "risn:pointer-events-auto" : "risn:pointer-events-none"
      }
      data-testid="sticky-notes-dock"
      aria-hidden={!open}
    >
      <DraggablePanel
        initialPosition={{ top: 120, left: 24 }}
        storageKey={stickyNotesDockStorageKey(databaseName)}
        legacyStorageKey={STICKY_NOTES_LEGACY_DOCK_STORAGE_KEY}
        headerHeight={STICKY_HEADER_HEIGHT}
        className={`risn:w-84 risn:max-w-[calc(100vw-2rem)] risn:min-w-0 ${STICKY_CHROME_SURFACE_CLASS}`}
        ariaLabel={messages.dockAriaLabel}
      >
        <div className="risn:flex risn:w-full risn:min-w-0 risn:flex-col risn:overflow-hidden">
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

          <div className="risn:h-64 risn:min-w-0 risn:overflow-x-hidden risn:overflow-y-auto">
            <ul className="risn:w-full risn:min-w-0 risn:divide-y risn:divide-gray-100 risn:dark:divide-gray-800">
              {notes.length === 0 ? (
                <li>
                  <p
                    className="risn:px-3 risn:py-4 risn:text-center risn:text-sm risn:text-gray-500 risn:dark:text-gray-400"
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
