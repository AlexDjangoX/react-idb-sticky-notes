import { render, screen } from "@testing-library/react";
import { useState } from "react";

import { StickyNote } from "../src/components/StickyNote";
import { StickyNoteDragDropShell } from "../src/components/StickyNoteDragDropShell";
import { noteAfterDragTransform } from "../src/hooks/stickyNoteGeometry";
import { StickyNotesMessagesProvider } from "../src/i18n/MessagesContext";
import { createStickyNote } from "./fixtures";

function DraggableNote() {
  const [note, setNote] = useState(() =>
    createStickyNote({
      id: "drag-note",
      position: { top: 120, left: 80 },
      size: { width: 300, height: 200 },
    }),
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

describe("StickyNote drag", () => {
  it("applies the drag transform then clamps to the viewport", () => {
    const note = createStickyNote({
      position: { top: 120, left: 80 },
      size: { width: 300, height: 200 },
    });
    const moved = noteAfterDragTransform(
      note,
      { x: 40, y: 24 },
      { width: 1200, height: 900 },
    );
    expect(moved.position).toEqual({ top: 144, left: 120 });
  });

  it("renders a note inside the real dnd-kit drag shell", () => {
    render(<DraggableNote />);
    expect(screen.getByTestId("sticky-note")).toBeInTheDocument();
    expect(screen.getByTestId("sticky-note-header")).toBeInTheDocument();
  });
});
