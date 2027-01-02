import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import { StickyNotesThemeToggle } from "../src/theme/StickyNotesThemeToggle";
import { createTestDatabase, drag, findNote } from "./renderStickyNotes";

async function renderNote(content = "Hello") {
  const db = createTestDatabase();
  await db.seed({ content });
  db.render();
  return findNote();
}

describe("sticky note interface", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps the same element when a note moves, so it doesn't animate in again", async () => {
    const { note, header } = await renderNote();
    drag(header, 40, 0);
    expect(screen.getByTestId("sticky-note")).toBe(note);
  });

  it("plays the exit animation in place before removing a deleted note", async () => {
    const db = createTestDatabase();
    await db.seed({ id: "newer", createdAt: 2 });
    await db.seed({ id: "older", createdAt: 1 });
    db.render();
    const [first, second] = await screen.findAllByTestId("sticky-note");

    fireEvent.click(within(first!).getByTestId("delete-initiate-button"));
    fireEvent.click(within(first!).getByTestId("delete-confirm-button"));

    await waitFor(() => expect(first).toHaveClass("sticky-note-exit"));
    expect(screen.getAllByTestId("sticky-note")).toEqual([first, second]);
    await waitFor(() => expect(first).not.toBeInTheDocument());
    expect(screen.getAllByTestId("sticky-note")).toEqual([second]);
  });

  it("hides and shows all notes from the dock", async () => {
    const db = createTestDatabase();
    await db.seed();
    await db.seed();
    db.render();
    await screen.findAllByTestId("sticky-note");

    fireEvent.click(screen.getByTestId("sticky-notes-dock-hide-all"));
    await waitFor(() =>
      expect(screen.queryAllByTestId("sticky-note")).toHaveLength(0),
    );
    expect((await db.stored()).map((note) => note.visible)).toEqual([
      false,
      false,
    ]);

    fireEvent.click(screen.getByTestId("sticky-notes-dock-show-all"));
    expect(await screen.findAllByTestId("sticky-note")).toHaveLength(2);
  });

  it("confirms a copy and then resets", async () => {
    const copied: string[] = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void copied.push(text) },
    });
    await renderNote("Copy me");
    const button = screen.getByTestId("sticky-note-copy");

    vi.useFakeTimers();
    await act(async () => {
      fireEvent.click(button);
    });
    expect(copied).toEqual(["Copy me"]);
    expect(button).toHaveAccessibleName("Note copied to clipboard");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(button).toHaveAccessibleName("Copy note to clipboard");
  });

  it("stacks tooltips outside the overlay with the overlay's z-index", async () => {
    createTestDatabase().render({
      children: <StickyNotesThemeToggle />,
      overlay: { zIndex: 80 },
    });
    fireEvent.focus(screen.getByTestId("sticky-notes-theme-toggle"));

    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Switch to dark mode");
    const root = screen.getByTestId("sticky-notes-portal-root");
    expect(root).toContainElement(tooltip);
    expect(root.style.getPropertyValue("--risn-z-overlay")).toBe("80");
  });
});
