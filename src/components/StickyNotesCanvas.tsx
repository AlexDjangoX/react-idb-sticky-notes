import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { StickyNoteData } from "../model/types";
import { useStickyNotes } from "../session/stickyNotesContext";
import { StickyNote } from "./StickyNote";

const STICKY_NOTE_EXIT_MS = 200;

type StickyNotesCanvasItemProps = {
  note: StickyNoteData;
  isFocused: boolean;
  stackZIndex: number;
  exiting?: boolean;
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
  exiting = false,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onActivate,
}: StickyNotesCanvasItemProps) {
  if (!note.visible && !exiting) {
    return null;
  }

  return (
    <StickyNote
      note={note}
      stackZIndex={stackZIndex}
      exiting={exiting}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onToggleVisibility={() => onToggleVisibility(note.id)}
      onActivate={onActivate}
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
  const [exitingNotes, setExitingNotes] = useState<StickyNoteData[]>([]);
  const previousNotesRef = useRef(notes);
  const exitTimersRef = useRef(
    new Map<string, ReturnType<typeof setTimeout>>(),
  );

  useLayoutEffect(() => {
    const previous = previousNotesRef.current;
    previousNotesRef.current = notes;
    const currentIds = new Set(notes.map((note) => note.id));
    const removed = previous.filter(
      (note) => !currentIds.has(note.id) && note.visible,
    );
    if (removed.length === 0) return;

    setExitingNotes((current) => {
      const ids = new Set(current.map((note) => note.id));
      return [...current, ...removed.filter((note) => !ids.has(note.id))];
    });

    for (const note of removed) {
      const existing = exitTimersRef.current.get(note.id);
      if (existing) clearTimeout(existing);
      const timer = setTimeout(() => {
        exitTimersRef.current.delete(note.id);
        setExitingNotes((current) =>
          current.filter((item) => item.id !== note.id),
        );
      }, STICKY_NOTE_EXIT_MS);
      exitTimersRef.current.set(note.id, timer);
    }
  }, [notes]);

  useEffect(() => {
    const timers = exitTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
    };
  }, []);

  const liveIds = new Set(notes.map((note) => note.id));
  const exitingVisible = exitingNotes.filter((note) => !liveIds.has(note.id));
  const displayNotes = [...notes, ...exitingVisible];
  const exitingIds = new Set(exitingVisible.map((note) => note.id));

  return (
    <>
      {displayNotes.map((note, index) => (
        <StickyNotesCanvasItem
          key={note.id}
          note={note}
          exiting={exitingIds.has(note.id)}
          isFocused={!exitingIds.has(note.id) && focusedNoteId === note.id}
          stackZIndex={stickyNoteStackZIndex(
            index,
            displayNotes.length,
            !exitingIds.has(note.id) && focusedNoteId === note.id,
          )}
          onUpdate={updateNote}
          onDelete={deleteNote}
          onToggleVisibility={toggleNoteVisibility}
          onActivate={focusNote}
        />
      ))}
    </>
  );
}
