import { fireEvent, screen } from "@testing-library/react";

import { moveNote } from "../src/geometry";
import { createStickyNote } from "./fixtures";
import {
  createTestDatabase,
  drag,
  findNote,
  press,
  typeInNote,
} from "./renderStickyNotes";

const START = { top: 100, left: 100 };

async function renderNote() {
  const db = createTestDatabase();
  const seeded = await db.seed();
  const view = db.render();
  const storedNote = async () => (await db.stored())[0]!;
  return { ...(await findNote()), ...view, seeded, storedNote };
}

describe("StickyNote drag", () => {
  it("applies the drag transform then clamps to the viewport", () => {
    const note = createStickyNote({
      position: { top: 120, left: 80 },
      size: { width: 300, height: 200 },
    });
    const moved = moveNote(
      note,
      { x: 40, y: 24 },
      { width: 1200, height: 900 },
    );
    expect(moved.position).toEqual({ top: 144, left: 120 });
  });

  it.each(["mouse", "touch"])(
    "moves the note with %s and saves the new position",
    async (pointerType) => {
      const { header, position, storedNote } = await renderNote();

      const gesture = press(header, { pointerType });
      gesture.move(40, 20);
      expect(position()).toEqual({ top: 120, left: 140 });

      gesture.release(50, 30);
      expect(position()).toEqual({ top: 130, left: 150 });
      expect((await storedNote()).position).toEqual({ top: 130, left: 150 });
    },
  );

  it("ignores a move within the 8px threshold", async () => {
    const { header, position, seeded, storedNote } = await renderNote();
    drag(header, 8, 0);
    expect(position()).toEqual(START);
    expect(await storedNote()).toEqual(seeded);
  });

  it("ignores the right mouse button", async () => {
    const { header, position, seeded, storedNote } = await renderNote();
    drag(header, 50, 50, { button: 2 });
    expect(position()).toEqual(START);
    expect(await storedNote()).toEqual(seeded);
  });

  it("ignores other pointers during a drag", async () => {
    const { header, position, storedNote } = await renderNote();
    const other = { pointerId: 2, isPrimary: false };

    const gesture = press(header);
    gesture.move(20, 0);
    gesture.move(300, 300, other);
    gesture.release(300, 300, other);
    expect(position()).toEqual({ top: 100, left: 120 });

    gesture.release(20, 0);
    expect((await storedNote()).position).toEqual({ top: 100, left: 120 });
  });

  it("stops at the edge of the viewport", async () => {
    const { header, position, storedNote } = await renderNote();
    const corner = { top: 60, left: window.innerWidth - 300 };

    const gesture = press(header);
    gesture.move(5000, -5000);
    expect(position()).toEqual(corner);

    gesture.release(5000, -5000);
    expect((await storedNote()).position).toEqual(corner);
  });

  it.each([
    ["Escape", () => fireEvent.keyDown(window, { key: "Escape" })],
    ["a cancelled pointer", (g: ReturnType<typeof press>) => g.cancel()],
    ["leaving the window", () => fireEvent.blur(window)],
  ])("puts the note back after %s", async (_name, interrupt) => {
    const { header, position, seeded, storedNote } = await renderNote();

    const gesture = press(header);
    gesture.move(50, 50);
    interrupt(gesture);
    gesture.release(50, 50);
    expect(position()).toEqual(START);
    expect(await storedNote()).toEqual(seeded);

    drag(header, 20, 0);
    expect((await storedNote()).position).toEqual({ top: 100, left: 120 });
  });

  it("saves nothing when the note is removed mid-drag", async () => {
    const { header, storedNote } = await renderNote();
    const gesture = press(header);
    gesture.move(50, 50);

    // Hiding unmounts the note while saves are still accepted.
    fireEvent.click(screen.getByTestId(/^sticky-note-visibility-toggle-/));
    expect(header).not.toBeInTheDocument();
    // The header is detached, so release where the drag listeners live.
    fireEvent.pointerUp(window, {
      pointerId: 1,
      isPrimary: true,
      clientX: 250,
      clientY: 250,
    });

    expect(await storedNote()).toMatchObject({
      visible: false,
      position: START,
    });
  });

  it("recovers when a release was missed", async () => {
    const { header, position } = await renderNote();
    press(header).move(50, 50);
    drag(header, 20, 0);
    expect(position()).toEqual({ top: 100, left: 120 });
  });

  it("drags from a toolbar button without pressing it", async () => {
    const { note, storedNote } = await renderNote();
    const hide = screen.getByTestId("sticky-note-visibility");

    drag(hide, 30, 0);
    fireEvent.click(hide);
    expect(note).toHaveClass("sticky-note-focused");
    expect(await storedNote()).toMatchObject({
      visible: true,
      position: { top: 100, left: 130 },
    });

    drag(hide, 0, 0);
    fireEvent.click(hide);
    expect(await storedNote()).toMatchObject({ visible: false });
  });

  it("does not drag from inside the help popover", async () => {
    const { position, seeded, storedNote } = await renderNote();
    fireEvent.click(screen.getByTestId("sticky-note-markdown-help"));
    drag(screen.getByTestId("sticky-note-markdown-help-popover"), 50, 50);
    expect(position()).toEqual(START);
    expect(await storedNote()).toEqual(seeded);
  });

  it("moves with the arrow keys when the header has focus", async () => {
    const { header, position, storedNote } = await renderNote();
    expect(header).toHaveAccessibleName("Move note with arrow keys");
    expect(header).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(header, { key: "ArrowRight" });
    expect(position()).toEqual({ top: 100, left: 110 });

    fireEvent.keyDown(header, { key: "ArrowDown", shiftKey: true });
    expect(position()).toEqual({ top: 150, left: 110 });
    expect((await storedNote()).position).toEqual({ top: 150, left: 110 });
  });

  it("ignores arrow keys on child buttons and with Ctrl", async () => {
    const { header, position } = await renderNote();
    fireEvent.keyDown(screen.getByTestId("sticky-note-visibility"), {
      key: "ArrowRight",
    });
    fireEvent.keyDown(header, { key: "ArrowRight", ctrlKey: true });
    expect(position()).toEqual(START);
  });

  it("raises the note when it receives keyboard focus", async () => {
    const { note, header } = await renderNote();
    fireEvent.focus(header);
    expect(note).toHaveClass("sticky-note-focused");
  });

  it("resizes the note from its corner handle", async () => {
    const { note, storedNote } = await renderNote();

    const gesture = press(screen.getByTestId("sticky-note-resize-handle"));
    gesture.move(60, 40);
    expect(note).toHaveStyle({ width: "360px", height: "240px" });

    gesture.release(60, 40);
    expect(await storedNote()).toMatchObject({
      position: START,
      size: { width: 360, height: 240 },
    });
  });

  it("saves text typed just before a drag", async () => {
    const { header, storedNote } = await renderNote();
    typeInNote("Remember the milk");
    drag(header, 20, 0);
    expect(await storedNote()).toMatchObject({
      content: "Remember the milk",
      position: { top: 100, left: 120 },
    });
  });
});
