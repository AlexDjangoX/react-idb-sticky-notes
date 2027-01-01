import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState, type RefObject } from "react";

import { StickyNoteContentArea } from "../src/components/parts/StickyNoteContentArea";
import { StickyNotesMessagesProvider } from "../src/i18n/MessagesContext";
import { SAMPLE_NOTE_MARKDOWN } from "../demo/sampleNoteMarkdown";

function PreviewHost({ initial }: { initial: string }) {
  const [content, setContent] = useState(initial);
  const textareaRef = {
    current: null,
  } as RefObject<HTMLTextAreaElement | null>;

  return (
    <StickyNotesMessagesProvider>
      <div data-testid="host-content">{content}</div>
      <StickyNoteContentArea
        content={content}
        showPreview
        textareaRef={textareaRef}
        onFocus={() => undefined}
        onBlur={() => undefined}
        onPaste={() => undefined}
        onChange={() => undefined}
        onPreviewContentChange={setContent}
      />
    </StickyNotesMessagesProvider>
  );
}

describe("sticky note task checkbox integration", () => {
  it("toggles a task in gallery markdown and updates host content", async () => {
    const taskOnly = "- [ ] Todo only";
    render(<PreviewHost initial={taskOnly} />);

    const box = await screen.findByRole("checkbox");
    expect(box).not.toBeChecked();

    fireEvent.click(box);
    await waitFor(() => {
      expect(screen.getByTestId("host-content")).toHaveTextContent(
        "- [x] Todo only",
      );
    });
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("toggles the third task in the full gallery sample", async () => {
    render(<PreviewHost initial={SAMPLE_NOTE_MARKDOWN} />);

    const boxes = await screen.findAllByRole("checkbox");
    expect(boxes).toHaveLength(3);
    expect(boxes[2]).not.toBeChecked();

    fireEvent.click(boxes[2]!);

    await waitFor(() => {
      const host = screen.getByTestId("host-content").textContent ?? "";
      expect(host).toContain("- [x] Review on a narrow note");
    });
    expect(boxes[2]).toBeChecked();
  });
});
