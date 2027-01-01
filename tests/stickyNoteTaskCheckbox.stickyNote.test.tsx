import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";

import { StickyNote } from "../src/components/StickyNote";
import { StickyNoteDragDropShell } from "../src/components/StickyNoteDragDropShell";
import { StickyNotesMessagesProvider } from "../src/i18n/MessagesContext";
import { SAMPLE_NOTE_MARKDOWN } from "../demo/sampleNoteMarkdown";
import { createStickyNote } from "./fixtures";

function GalleryNote() {
  const [note, setNote] = useState(() =>
    createStickyNote({ content: SAMPLE_NOTE_MARKDOWN }),
  );

  return (
    <StickyNotesMessagesProvider>
      <StickyNoteDragDropShell>
        <StickyNote
          note={note}
          onUpdate={async (next) => {
            setNote(next);
            return true;
          }}
          onDelete={() => undefined}
          onToggleVisibility={() => undefined}
        />
      </StickyNoteDragDropShell>
    </StickyNotesMessagesProvider>
  );
}

describe("StickyNote gallery task checkboxes with dnd-kit", () => {
  it("toggles third task and persists content on the note", async () => {
    render(<GalleryNote />);

    const boxes = await screen.findAllByRole("checkbox");
    expect(boxes).toHaveLength(3);
    const third = boxes[2]!;
    expect(third).not.toBeChecked();

    fireEvent.click(third);

    await waitFor(() => {
      expect(third).toBeChecked();
    });
    await waitFor(() => {
      expect(
        screen.getByTestId("sticky-note-content-preview"),
      ).toHaveTextContent("Review on a narrow note");
    });
  });
});
