import { useEffect, useState } from "react";

import type { StickyNoteData } from "../model/types";
import { useStickyNotes } from "../session/stickyNotesContext";
import { StickyNote } from "./StickyNote";

const STICKY_NOTE_EXIT_MS = 200;

type CanvasItem = { note: StickyNoteData; exiting: boolean };

/** Returns the current notes, with deleted ones kept in place while exiting. */
function mergeExiting(
  previous: CanvasItem[],
  notes: StickyNoteData[],
): CanvasItem[] {
  const liveIds = new Set(notes.map((note) => note.id));
  const items = notes.map((note) => ({ note, exiting: false }));
  previous.forEach(({ note }, index) => {
    if (note.visible && !liveIds.has(note.id)) {
      items.splice(index, 0, { note, exiting: true });
    }
  });
  return items;
}

function useCanvasItems(notes: StickyNoteData[]): CanvasItem[] {
  const [state, setState] = useState(() => ({
    notes,
    items: mergeExiting([], notes),
  }));

  let { items } = state;
  if (state.notes !== notes) {
    items = mergeExiting(state.items, notes);
    setState({ notes, items });
  }

  const hasExiting = items.some((item) => item.exiting);
  useEffect(() => {
    if (!hasExiting) return;
    const timer = setTimeout(() => {
      setState((current) => ({
        ...current,
        items: current.items.filter((item) => !item.exiting),
      }));
    }, STICKY_NOTE_EXIT_MS);
    return () => clearTimeout(timer);
  }, [hasExiting]);

  return items;
}

export function StickyNotesCanvas() {
  const {
    notes,
    focusedNoteId,
    updateNote,
    deleteNote,
    toggleNoteVisibility,
    focusNote,
  } = useStickyNotes();
  const items = useCanvasItems(notes);

  return (
    <>
      {items
        .filter(({ note }) => note.visible)
        .map(({ note, exiting }) => (
          <StickyNote
            key={note.id}
            note={note}
            exiting={exiting}
            isFocused={!exiting && focusedNoteId === note.id}
            onUpdate={updateNote}
            onDelete={deleteNote}
            onToggleVisibility={toggleNoteVisibility}
            onActivate={focusNote}
          />
        ))}
    </>
  );
}
