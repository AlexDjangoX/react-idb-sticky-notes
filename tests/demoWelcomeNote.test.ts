import { renderHook } from "@testing-library/react";

import { WELCOME_NOTE_MARKDOWN } from "../demo/sampleNoteMarkdown";
import { seedWelcomeNote } from "../demo/welcomeNote";
import { useStickyNotesController } from "../src/session/useStickyNotesController";

function openNotes(databaseName: string) {
  return renderHook(() => useStickyNotesController(databaseName, "default"))
    .result.current;
}

describe("demo welcome note", () => {
  it("is added once to an empty board", async () => {
    const api = openNotes("welcome-empty");
    await seedWelcomeNote(api);
    await seedWelcomeNote(api);

    const notes = await api.loadNotes();
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({
      content: WELCOME_NOTE_MARKDOWN,
      size: { width: 448, height: 640 },
    });
  });

  it("replaces outdated welcome text", async () => {
    const api = openNotes("welcome-outdated");
    await api.addNote({ content: "# Try this note" });
    await seedWelcomeNote(api);
    expect((await api.loadNotes())[0]?.content).toBe(WELCOME_NOTE_MARKDOWN);
  });

  it("leaves a board with other notes alone", async () => {
    const api = openNotes("welcome-other");
    await api.addNote({ content: "My own note" });
    await seedWelcomeNote(api);
    expect((await api.loadNotes()).map((note) => note.content)).toEqual([
      "My own note",
    ]);
  });
});
