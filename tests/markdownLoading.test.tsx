import { render, screen } from "@testing-library/react";

import { StickyNote } from "../src/components/StickyNote";
import { StickyNoteMarkdown } from "../src/content/StickyNoteMarkdown";
import { createStickyNote } from "./fixtures";

// The renderer loads once per test file, so this file has a single test.
it("shows notes with their Markdown already rendered", async () => {
  const content = "# Title\n\n**bold**";
  const preview = render(<StickyNoteMarkdown content={content} />);
  const note = render(
    <StickyNote
      note={createStickyNote({ content })}
      onUpdate={async () => true}
      onDelete={() => undefined}
      onToggleVisibility={() => undefined}
    />,
  );

  expect(preview.container).toBeEmptyDOMElement();
  expect(note.container).toBeEmptyDOMElement();

  await screen.findByTestId("sticky-note");
  expect(screen.getAllByRole("heading", { name: "Title" })).toHaveLength(2);
  expect(document.body).not.toHaveTextContent("**bold**");

  // Later notes render straight away.
  const later = render(<StickyNoteMarkdown content="## Later" />);
  expect(later.getByRole("heading", { name: "Later" })).toBeInTheDocument();
});
