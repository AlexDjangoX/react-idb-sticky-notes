import { fireEvent, screen, waitFor } from "@testing-library/react";

import {
  SAMPLE_NOTE_MARKDOWN,
  WELCOME_NOTE_MARKDOWN,
} from "../demo/sampleNoteMarkdown";
import { createTestDatabase, findNote, typeInNote } from "./renderStickyNotes";

async function renderNote(content = "") {
  const db = createTestDatabase();
  await db.seed({ content });
  db.render();
  await findNote();
  return async () => (await db.stored())[0]!;
}

describe("editing a note", () => {
  it("saves typed text after a short pause", async () => {
    const storedNote = await renderNote();
    typeInNote("Hello");
    expect(screen.getByTestId("sticky-note-content")).toHaveValue("Hello");
    await waitFor(async () => {
      expect((await storedNote()).content).toBe("Hello");
    });
  });

  it("saves pending text together with a color change", async () => {
    const storedNote = await renderNote();
    typeInNote("Hello");
    fireEvent.click(screen.getByTestId("sticky-note-color-2"));
    expect(await storedNote()).toMatchObject({
      content: "Hello",
      color: "blue",
    });
  });

  it("focuses the editor when switching from the preview", async () => {
    await renderNote("Hello");
    fireEvent.click(screen.getByTestId("sticky-note-content-toggle-edit"));
    expect(screen.getByTestId("sticky-note-content")).toHaveFocus();
  });

  it("saves a ticked task right away", async () => {
    const storedNote = await renderNote("- [ ] Milk");
    fireEvent.click(await screen.findByRole("checkbox"));
    expect((await storedNote()).content).toBe("- [x] Milk");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("keeps the same checkbox in place after ticking it", async () => {
    await renderNote("- [ ] Milk\n- [ ] Milk");
    const [, second] = await screen.findAllByRole("checkbox");
    fireEvent.click(second!);

    const boxes = screen.getAllByRole("checkbox");
    expect(boxes[1]).toBe(second);
    expect(boxes[0]).not.toBeChecked();
    expect(boxes[1]).toBeChecked();
  });

  it.each([
    ["spaced out", "- [ ] Milk\n\n- [ ] Eggs"],
    ["numbered", "1. [ ] Milk\n2) [ ] Eggs"],
    ["quoted", "> - [ ] Milk\n> - [ ] Eggs"],
    ["nested on one line", "- - [ ] Milk\n  - [ ] Eggs"],
  ])("ticks %s tasks", async (_, content) => {
    const storedNote = await renderNote(content);
    const boxes = await screen.findAllByRole("checkbox");

    fireEvent.click(boxes[1]!);
    expect((await storedNote()).content).toBe(
      content.replace("[ ] Eggs", "[x] Eggs"),
    );
    fireEvent.click(screen.getAllByRole("checkbox")[0]!);
    expect((await storedNote()).content).toBe(content.replaceAll("[ ]", "[x]"));
  });

  it.each([
    ["welcome", WELCOME_NOTE_MARKDOWN],
    ["gallery", SAMPLE_NOTE_MARKDOWN],
  ])("ticks every task in the %s note and back", async (_, content) => {
    const storedNote = await renderNote(content);
    const boxes = () => screen.getAllByRole<HTMLInputElement>("checkbox");
    await screen.findAllByRole("checkbox");
    const initial = boxes().map((box) => box.checked);
    const states = () => boxes().map((box) => box.checked);

    initial.forEach((_, i) => fireEvent.click(boxes()[i]!));
    expect(states()).toEqual(initial.map((checked) => !checked));
    const flipped = content.replace(/^- \[([ x])\]/gm, (_, mark: string) =>
      mark === "x" ? "- [ ]" : "- [x]",
    );
    expect((await storedNote()).content).toBe(flipped);

    initial.forEach((_, i) => fireEvent.click(boxes()[i]!));
    expect(states()).toEqual(initial);
    expect((await storedNote()).content).toBe(content);
  });
});
