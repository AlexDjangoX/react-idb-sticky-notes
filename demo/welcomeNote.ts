import { useEffect } from "react";

import { useStickyNotes, type StickyNotesApi } from "../src/index";
import { WELCOME_NOTE_MARKDOWN, isDemoWelcomeNote } from "./sampleNoteMarkdown";

/** Keep in sync with the blocking script in `demo/index.html`. */
export const DEMO_DATABASE_NAME = "react-idb-sticky-notes-demo";

const WELCOME_NOTE_SIZE = { width: 448, height: 640 };

type SeedApi = Pick<StickyNotesApi, "addNote" | "loadNotes" | "updateNote">;

function welcomeNotePosition(): { top: number; left: number } {
  const width = window.innerWidth;
  const left = Math.max(
    24,
    Math.min(width - WELCOME_NOTE_SIZE.width - 24, Math.round(width * 0.48)),
  );
  return { top: 96, left };
}

async function createWelcomeNote({ addNote, loadNotes, updateNote }: SeedApi) {
  const id = await addNote({ content: WELCOME_NOTE_MARKDOWN });
  const created = (await loadNotes()).find((note) => note.id === id);
  if (!created) return;
  await updateNote({
    ...created,
    size: { ...WELCOME_NOTE_SIZE },
    position: welcomeNotePosition(),
  });
}

/** Adds the welcome note to an empty board, or refreshes an outdated one. */
export async function seedWelcomeNote(api: SeedApi) {
  const existing = await api.loadNotes();
  if (existing.length === 0) {
    await createWelcomeNote(api);
    return;
  }
  const welcome = existing.find((note) => isDemoWelcomeNote(note.content));
  if (!welcome || welcome.content === WELCOME_NOTE_MARKDOWN) return;
  await api.updateNote({
    ...welcome,
    content: WELCOME_NOTE_MARKDOWN,
    size: { ...WELCOME_NOTE_SIZE },
  });
}

// Runs one seed at a time, so a repeated effect cannot add a second note.
let seedQueue: Promise<void> = Promise.resolve();

export function useWelcomeNote() {
  const { addNote, loadNotes, updateNote } = useStickyNotes();

  useEffect(() => {
    let cancelled = false;
    seedQueue = seedQueue.then(async () => {
      if (cancelled) return;
      try {
        window.localStorage.removeItem(`${DEMO_DATABASE_NAME}:welcome-seeded`);
        await seedWelcomeNote({ addNote, loadNotes, updateNote });
      } catch {
        // IndexedDB may be unavailable; the demo still renders without a seed.
      }
    });
    return () => {
      cancelled = true;
    };
  }, [addNote, loadNotes, updateNote]);
}
