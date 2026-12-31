import { memo } from 'react';
import { AnimatePresence } from 'framer-motion';

import type { StickyNoteData } from '../model/types';
import { useStickyNotes } from '../session/stickyNotesContext';
import { StickyNote } from './StickyNote';

type StickyNotesCanvasItemProps = {
  note: StickyNoteData;
  isFocused: boolean;
  stackZIndex: number;
  onUpdate: (updatedNote: StickyNoteData) => Promise<boolean>;
  onDelete: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onActivate: (id: string) => void;
};

function stickyNoteStackZIndex(
  indexFromNewest: number,
  noteCount: number,
  isFocused: boolean,
): number {
  return isFocused ? noteCount + 1 : noteCount - indexFromNewest;
}

const StickyNotesCanvasItem = memo(function StickyNotesCanvasItem({
  note,
  isFocused,
  stackZIndex,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onActivate,
}: StickyNotesCanvasItemProps) {
  if (!note.visible) {
    return null;
  }

  return (
    <StickyNote
      note={note}
      stackZIndex={stackZIndex}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onToggleVisibility={() => onToggleVisibility(note.id)}
      onActivate={() => onActivate(note.id)}
      isFocused={isFocused}
    />
  );
});

export function StickyNotesCanvas() {
  const {
    notes,
    focusedNoteId,
    updateNote,
    deleteNote,
    toggleNoteVisibility,
    focusNote,
  } = useStickyNotes();

  return (
    <AnimatePresence>
      {notes.map((note, index) => (
        <StickyNotesCanvasItem
          key={note.id}
          note={note}
          isFocused={focusedNoteId === note.id}
          stackZIndex={stickyNoteStackZIndex(
            index,
            notes.length,
            focusedNoteId === note.id,
          )}
          onUpdate={updateNote}
          onDelete={deleteNote}
          onToggleVisibility={toggleNoteVisibility}
          onActivate={focusNote}
        />
      ))}
    </AnimatePresence>
  );
}
